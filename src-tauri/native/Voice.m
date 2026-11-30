#import <AVFoundation/AVFoundation.h>
#import <Speech/Speech.h>

typedef void (*VoiceCallback)(void *, const char *, const char *);

@interface VocaVoice : NSObject <AVSpeechSynthesizerDelegate>
@property(nonatomic) AVAudioEngine *engine;
@property(nonatomic) SFSpeechRecognizer *recognizer;
@property(nonatomic) SFSpeechRecognitionTask *task;
@property(nonatomic) SFSpeechAudioBufferRecognitionRequest *request;
@property(nonatomic) NSString *transcript;
@property(nonatomic) NSString *failure;
@property(nonatomic) BOOL recording;
@property(nonatomic) BOOL starting;
@property(nonatomic, copy) void (^onRecognized)(NSString *, NSString *);
@property(nonatomic) AVSpeechSynthesizer *speaker;
@property(nonatomic) AVSpeechUtterance *utterance;
@property(nonatomic) NSString *speechStartedAt;
@property(nonatomic, copy) void (^onSpoken)(NSString *, NSString *);
@end

@implementation VocaVoice
- (void)releaseInput {
    if (!self.engine) return;
    [self.engine stop];
    [self.engine.inputNode removeTapOnBus:0];
    self.engine = nil;
}

- (void)completeRecognition:(NSString *)transcript error:(NSString *)error {
    [self releaseInput];
    SFSpeechRecognitionTask *task = self.task;
    self.task = nil;
    self.request = nil;
    self.recognizer = nil;
    [task cancel];
    self.transcript = [transcript stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
    self.failure = error;
    if (!self.onRecognized) return;
    void (^complete)(NSString *, NSString *) = self.onRecognized;
    self.onRecognized = nil;
    self.transcript = nil;
    self.failure = nil;
    complete(transcript, error);
}

- (void)startWithCompletion:(void (^)(NSString *, NSString *))complete {
    self.starting = NO;
    SFSpeechRecognizer *recognizer = [[SFSpeechRecognizer alloc] initWithLocale:[NSLocale localeWithLocaleIdentifier:@"en-US"]];
    if (!recognizer.available || !recognizer.supportsOnDeviceRecognition) {
        complete(nil, @"On-device English speech recognition is unavailable on this Mac.");
        return;
    }
    AVAudioEngine *engine = [AVAudioEngine new];
    AVAudioInputNode *input = engine.inputNode;
    AVAudioFormat *format = [input outputFormatForBus:0];
    if (format.sampleRate <= 0 || format.channelCount == 0) {
        complete(nil, @"No microphone input is available. Check macOS Sound settings.");
        return;
    }

    SFSpeechAudioBufferRecognitionRequest *request = [SFSpeechAudioBufferRecognitionRequest new];
    request.requiresOnDeviceRecognition = YES;
    request.shouldReportPartialResults = YES;
    if (@available(macOS 13.0, *)) request.addsPunctuation = NO;
    [input installTapOnBus:0 bufferSize:1024 format:format block:^(AVAudioPCMBuffer *buffer, AVAudioTime *time __attribute__((unused))) {
        [request appendAudioPCMBuffer:buffer];
    }];
    [engine prepare];
    if (![engine startAndReturnError:nil]) {
        [input removeTapOnBus:0];
        complete(nil, @"The microphone could not be started.");
        return;
    }

    self.engine = engine;
    self.recognizer = recognizer;
    self.recording = YES;
    self.transcript = nil;
    self.failure = nil;
    self.request = request;
    self.task = [recognizer recognitionTaskWithRequest:request resultHandler:^(SFSpeechRecognitionResult *result, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            if (self.request != request) return;
            if (result) self.transcript = result.bestTranscription.formattedString;
            if (!result.isFinal && !error) return;
            [self completeRecognition:self.transcript error:error ? @"Speech recognition stopped unexpectedly. Try recording again." : nil];
        });
    }];
    // Bound microphone capture even if the learner walks away.
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 55 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        if (self.request != request) return;
        [self releaseInput];
        [request endAudio];
    });
    complete(@"", nil);
}

- (void)stopWithCompletion:(void (^)(NSString *, NSString *))complete {
    if (!self.recording) {
        complete(nil, @"There is no recording to transcribe.");
        return;
    }
    self.recording = NO;
    if (!self.request) {
        complete(self.transcript ?: @"", self.failure);
        self.transcript = nil;
        self.failure = nil;
        return;
    }
    self.onRecognized = complete;
    [self releaseInput];
    SFSpeechAudioBufferRecognitionRequest *request = self.request;
    [request endAudio];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 2 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        if (self.request != request) return;
        // A delayed final result must not block the turn. Keep the last recognized text.
        [self completeRecognition:self.transcript ?: @"" error:nil];
    });
}

- (void)completePlayback:(NSString *)error {
    void (^complete)(NSString *, NSString *) = self.onSpoken;
    NSString *startedAt = self.speechStartedAt;
    self.onSpoken = nil;
    self.utterance = nil;
    self.speechStartedAt = nil;
    if (complete) complete(startedAt, error);
}

- (void)speechSynthesizer:(AVSpeechSynthesizer *)synthesizer didStartSpeechUtterance:(AVSpeechUtterance *)utterance {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.utterance != utterance) return;
        self.speechStartedAt = [NSString stringWithFormat:@"%.0f", NSDate.date.timeIntervalSince1970 * 1000];
    });
}

- (void)speechSynthesizer:(AVSpeechSynthesizer *)synthesizer didFinishSpeechUtterance:(AVSpeechUtterance *)utterance {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.utterance == utterance) [self completePlayback:nil];
    });
}

- (void)speechSynthesizer:(AVSpeechSynthesizer *)synthesizer didCancelSpeechUtterance:(AVSpeechUtterance *)utterance {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.utterance == utterance) [self completePlayback:@"Playback was interrupted."];
    });
}
@end

static VocaVoice *voice(void) {
    // All native state is accessed on the main dispatch queue.
    static VocaVoice *instance;
    if (!instance) instance = [VocaVoice new];
    return instance;
}

void voca_start_recording(void *context, VoiceCallback callback) {
    dispatch_async(dispatch_get_main_queue(), ^{
        VocaVoice *audio = voice();
        if (audio.starting || audio.recording || audio.onRecognized || audio.utterance) {
            callback(context, NULL, "Audio is busy.");
            return;
        }
        audio.starting = YES;
        [AVCaptureDevice requestAccessForMediaType:AVMediaTypeAudio completionHandler:^(BOOL granted) {
            if (!granted) {
                dispatch_async(dispatch_get_main_queue(), ^{
                    audio.starting = NO;
                    callback(context, NULL, "Allow microphone access in macOS Privacy & Security settings.");
                });
                return;
            }
            [SFSpeechRecognizer requestAuthorization:^(SFSpeechRecognizerAuthorizationStatus status) {
                dispatch_async(dispatch_get_main_queue(), ^{
                    if (status != SFSpeechRecognizerAuthorizationStatusAuthorized) {
                        audio.starting = NO;
                        callback(context, NULL, "Allow speech recognition in macOS Privacy & Security settings.");
                        return;
                    }
                    [audio startWithCompletion:^(NSString *value, NSString *error) {
                        callback(context, value.UTF8String, error.UTF8String);
                    }];
                });
            }];
        }];
    });
}

void voca_stop_recording(void *context, VoiceCallback callback) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [voice() stopWithCompletion:^(NSString *value, NSString *error) {
            callback(context, value.UTF8String, error.UTF8String);
        }];
    });
}

void voca_speak(const char *text, void *context, VoiceCallback callback) {
    NSString *message = [NSString stringWithUTF8String:text];
    dispatch_async(dispatch_get_main_queue(), ^{
        VocaVoice *audio = voice();
        if (audio.starting || audio.recording || audio.onRecognized || audio.utterance) {
            callback(context, NULL, "Audio is busy.");
            return;
        }
        AVSpeechSynthesisVoice *english = [AVSpeechSynthesisVoice voiceWithLanguage:@"en-US"];
        if (!english) {
            callback(context, NULL, "English playback is unavailable.");
            return;
        }
        if (!audio.speaker) {
            audio.speaker = [AVSpeechSynthesizer new];
            audio.speaker.delegate = audio;
        }
        AVSpeechUtterance *utterance = [AVSpeechUtterance speechUtteranceWithString:message];
        utterance.voice = english;
        audio.utterance = utterance;
        audio.onSpoken = ^(NSString *value, NSString *error) {
            callback(context, value.UTF8String, error.UTF8String);
        };
        [audio.speaker speakUtterance:utterance];
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 40 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{
            if (audio.utterance != utterance) return;
            [audio.speaker stopSpeakingAtBoundary:AVSpeechBoundaryImmediate];
            [audio completePlayback:@"Playback timed out."];
        });
    });
}
