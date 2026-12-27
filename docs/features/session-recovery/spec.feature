Feature: Session Recovery

  Scenario: Recover from an interrupted AI response
    Given a learner response has been saved
    When AI generation fails or is interrupted
    Then the learner response remains available
    And the incomplete AI response is excluded from the saved transcript
    And generation can be retried without submitting the learner response again

  Scenario: Resume an unfinished session
    Given an unfinished session with saved learner input
    When the learner returns to practice or reopens the application
    Then the session and saved input are restored

  Scenario: Restore an unsent text draft
    Given the learner has typed a text reply without submitting it
    When the learner returns to practice or reopens the application
    Then the text is restored as an editable draft
