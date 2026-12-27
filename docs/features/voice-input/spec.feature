Feature: Voice Input

  Scenario: Confirm a voice response
    Given the learner records a response
    When transcription completes
    Then the learner can review and edit the transcription
    And the response is submitted only after confirmation
