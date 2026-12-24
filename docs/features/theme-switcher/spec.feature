Feature: Theme Switcher

  Scenario: Use the default theme
    Given no saved theme preference exists
    When the application starts
    Then the light theme is applied

  Scenario Outline: Change theme
    Given the application is open
    When the user selects the <theme> theme
    Then the <theme> theme is applied
    And the preference is saved

    Examples:
      | theme |
      | light |
      | dark  |

  Scenario: Restore the selected theme
    Given a saved theme preference exists
    When the application starts
    Then the saved theme is applied

  Scenario: Handle a persistence failure
    Given theme preferences cannot be saved
    When the user changes the theme
    Then the selected theme is applied to the current window
    And a save failure message is displayed
