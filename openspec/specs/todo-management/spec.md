# todo-management Specification

## Purpose

Lets a person track personal tasks in a simple list they can keep up to date.

## Requirements

### Requirement: Create a todo item
The system SHALL allow a user to create a todo item with a non-empty title. The system MUST trim leading and trailing whitespace from the title before saving. The system MUST reject creation when the trimmed title is empty.

#### Scenario: Create a todo with a valid title
- **WHEN** the user submits a new todo title that contains non-empty text
- **THEN** the system adds a new todo item with that trimmed title and shows it in the todo list

#### Scenario: Reject an empty title
- **WHEN** the user submits a new todo title that is empty or contains only whitespace
- **THEN** the system does not create a todo item and the todo list remains unchanged

### Requirement: View todo items
The system SHALL display the user's todo items in a list. Each displayed item MUST show its title and whether it is completed.

#### Scenario: View existing todos
- **WHEN** the user opens the todo list and todo items exist
- **THEN** the system displays each todo item with its title and completion state

#### Scenario: View an empty list
- **WHEN** the user opens the todo list and no todo items exist
- **THEN** the system displays an empty-state indication that there are no todos

### Requirement: Update a todo item title
The system SHALL allow a user to edit the title of an existing todo item. The system MUST trim leading and trailing whitespace from the updated title. The system MUST reject the update when the trimmed title is empty and MUST keep the previous title.

#### Scenario: Edit a todo title successfully
- **WHEN** the user saves a new non-empty title for an existing todo item
- **THEN** the system updates that todo item to show the trimmed title

#### Scenario: Reject an empty edited title
- **WHEN** the user saves an edited title that is empty or contains only whitespace
- **THEN** the system keeps the todo item's previous title unchanged

### Requirement: Toggle todo completion
The system SHALL allow a user to mark a todo item as completed or not completed.

#### Scenario: Mark a todo as completed
- **WHEN** the user marks an incomplete todo item as completed
- **THEN** the system records that todo item as completed and displays it as completed

#### Scenario: Mark a todo as not completed
- **WHEN** the user marks a completed todo item as not completed
- **THEN** the system records that todo item as not completed and displays it as not completed

### Requirement: Delete a todo item
The system SHALL allow a user to delete an existing todo item.

#### Scenario: Delete a todo
- **WHEN** the user confirms deletion of a todo item
- **THEN** the system removes that todo item from the list and it is no longer displayed

### Requirement: Persist todos across sessions
The system SHALL persist todo items locally so they remain available after the user closes and reopens the app in the same browser.

#### Scenario: Todos remain after reload
- **WHEN** the user has created or changed todo items and then reloads or reopens the app
- **THEN** the system displays the previously saved todo items with their titles and completion states
