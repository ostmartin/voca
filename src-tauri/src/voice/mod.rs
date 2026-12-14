pub(crate) mod commands;

use crate::AppError;

#[cfg(target_os = "macos")]
mod native {
    use crate::AppError;
    use std::ffi::{CStr, CString, c_char, c_void};
    use tokio::sync::oneshot;

    type Completion = oneshot::Sender<Result<String, AppError>>;
    type Callback = extern "C" fn(*mut c_void, *const c_char, *const c_char);

    unsafe extern "C" {
        fn voca_start_recording(context: *mut c_void, callback: Callback);
        fn voca_stop_recording(context: *mut c_void, callback: Callback);
        fn voca_speak(text: *const c_char, context: *mut c_void, callback: Callback);
    }

    extern "C" fn complete(context: *mut c_void, value: *const c_char, error: *const c_char) {
        // The native bridge calls back exactly once. Strings are borrowed for this call.
        let sender = unsafe { Box::from_raw(context.cast::<Completion>()) };
        let result = if !error.is_null() {
            let message = unsafe { CStr::from_ptr(error) }.to_string_lossy();
            Err(AppError::new("audio", message.into_owned()))
        } else if !value.is_null() {
            Ok(unsafe { CStr::from_ptr(value) }
                .to_string_lossy()
                .into_owned())
        } else {
            Err(AppError::new(
                "audio",
                "macOS did not return an audio result.",
            ))
        };
        let _ = sender.send(result);
    }

    async fn call(start: impl FnOnce(*mut c_void, Callback) + Send) -> Result<String, AppError> {
        let (sender, receiver) = oneshot::channel::<Result<String, AppError>>();
        start(Box::into_raw(Box::new(sender)).cast(), complete);
        receiver
            .await
            .map_err(|_| AppError::new("audio", "The audio operation was interrupted."))?
    }

    pub async fn start() -> Result<(), AppError> {
        call(|context, callback| unsafe { voca_start_recording(context, callback) }).await?;
        Ok(())
    }

    pub async fn stop() -> Result<String, AppError> {
        call(|context, callback| unsafe { voca_stop_recording(context, callback) }).await
    }

    pub async fn speak(text: String) -> Result<u64, AppError> {
        let text = CString::new(text)
            .map_err(|_| AppError::new("audio", "The reply contains invalid speech text."))?;
        let timestamp = call(move |context, callback| unsafe {
            voca_speak(text.as_ptr(), context, callback);
        })
        .await?;
        timestamp
            .parse()
            .map_err(|_| AppError::new("audio", "Playback did not report a start time."))
    }
}

pub async fn start_recording() -> Result<(), AppError> {
    #[cfg(target_os = "macos")]
    return native::start().await;
    #[cfg(not(target_os = "macos"))]
    Err(AppError::new("platform", "Voice recording requires macOS."))
}

pub async fn stop_recording() -> Result<String, AppError> {
    #[cfg(target_os = "macos")]
    return native::stop().await;
    #[cfg(not(target_os = "macos"))]
    Err(AppError::new("platform", "Voice recording requires macOS."))
}

pub async fn speak(text: String) -> Result<u64, AppError> {
    #[cfg(target_os = "macos")]
    return native::speak(text).await;
    #[cfg(not(target_os = "macos"))]
    {
        let _ = text;
        Err(AppError::new("platform", "Voice playback requires macOS."))
    }
}
