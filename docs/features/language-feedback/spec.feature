Feature: Language Feedback

  Scenario: Request feedback for a completed session
    Given a completed session without feedback
    When the learner requests feedback
    Then feedback is generated from the saved textual transcript
    And successful feedback is saved for the session

  Scenario: Retry failed feedback generation
    Given a completed session
    When feedback generation fails
    Then the completed session remains available
    And feedback generation can be retried
    And further practice is not blocked
