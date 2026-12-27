Feature: Text Session
  Speaking Practice owns the text conversation and stores the session and
  its transcript. Session History owns access to completed sessions.
  Feedback, session recovery, voice input, and playback are separate
  capabilities.
  The learner supplies the topic for every text session.

  Scenario: Start a conversation
    Given no unfinished session exists
    When the learner enters a non-empty topic and starts a session
    Then an opening question is provided

  Scenario: Prevent multiple unfinished sessions
    Given an unfinished session exists
    When the learner attempts to start another session
    Then the existing session must be completed or canceled first

  Scenario: Exchange text replies
    Given the learner has received the opening question
    When the learner submits a text reply
    Then the learner's reply is saved before partner generation starts
    And the partner's reply streams into the current transcript
    And the partner's reply is saved only after it is complete

  Scenario: Complete a text session
    Given an active session with at least one learner response
    When the learner completes the session
    Then the session and its transcript are stored as completed
    And a new session can be started

  Scenario: Cancel an empty session
    Given a session without learner responses
    When the learner ends the session
    Then the session is canceled
    And a new session can be started
