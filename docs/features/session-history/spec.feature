Feature: Session History

  Scenario: List completed learning sessions
    Given the learner has completed learning sessions
    When the learner opens session history
    Then completed learning sessions are listed chronologically
    And sessions without feedback are included
    And canceled and Local Demo sessions are excluded

  Scenario: View a completed session
    Given a completed session
    When the learner opens it from history
    Then its transcript and available feedback are displayed
    And the session is read-only
