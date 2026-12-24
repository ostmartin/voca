Feature: Practice Session

  Scenario: Start a conversation
    Given no unfinished session exists
    When the learner selects a topic and starts a session
    Then an opening question is provided

  Scenario: Prevent multiple unfinished sessions
    Given an unfinished session exists
    When the learner attempts to start another session
    Then the existing session must be completed or canceled first

  Scenario: Confirm a voice response
    Given the learner records a response
    When transcription completes
    Then the learner can review and edit the transcription
    And the response is submitted only after confirmation

  Scenario: Recover from an interrupted AI response
    Given a learner response has been saved
    When AI generation fails
    Then the learner response remains available
    And the incomplete AI response is excluded from saved history
    And generation can be retried

  Scenario: Resume an unfinished session
    Given an unfinished session with saved learner input
    When the learner reopens the application
    Then the session and saved input are restored

  Scenario: Complete a session without feedback
    Given an active session with at least one learner response
    When the learner completes the session without feedback
    Then the session is available in history
    And a new session can be started

  Scenario: Cancel an empty session
    Given a session without learner responses
    When the learner ends the session
    Then the session is canceled
    And it is excluded from learning history

  Scenario: Retry failed feedback generation
    Given a completed session
    When feedback generation fails
    Then the completed session remains available
    And feedback generation can be retried
    And further practice is not blocked

  Scenario: View a completed session
    Given a completed session
    When the learner opens it from history
    Then its transcript and available feedback are displayed
    And the session is read-only
