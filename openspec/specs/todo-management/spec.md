# todo-management Specification

## Purpose

Lets a person track personal tasks in a simple list they can keep up to date.

## Requirements

### Requirement: Create a todo item
The system SHALL allow a user to create a todo item with a non-empty title. The system MUST trim leading and trailing whitespace from the title before saving. The system MUST reject creation when the trimmed title is empty. When creation is rejected, the system MUST keep the entered draft title and MUST show visible validation feedback. The system MUST clear that validation feedback when the user changes the draft or when a todo mutation or undo/redo succeeds.

#### Scenario: Create a todo with a valid title
- **WHEN** the user submits a new todo title that contains non-empty text
- **THEN** the system adds a new todo item with that trimmed title and shows it in the todo list

#### Scenario: Reject an empty title
- **WHEN** the user submits a new todo title that is empty or contains only whitespace
- **THEN** the system does not create a todo item, keeps the entered draft title, and shows visible validation feedback

### Requirement: View todo items
The system SHALL display the user's todo items in a list. Each displayed item MUST show its title and whether it is completed.

#### Scenario: View existing todos
- **WHEN** the user opens the todo list and todo items exist
- **THEN** the system displays each todo item with its title and completion state

#### Scenario: View an empty list
- **WHEN** the user opens the todo list and no todo items exist
- **THEN** the system displays an empty-state indication that there are no todos

### Requirement: Update a todo item title
The system SHALL allow a user to edit the title of an existing todo item. The system MUST trim leading and trailing whitespace from the updated title. The system MUST reject the update when the trimmed title is empty and MUST keep the previous saved title. When an edit is rejected, the system MUST keep the item in edit mode with the draft preserved and MUST show visible validation feedback. The system MUST clear that validation feedback when the user changes the draft or when a todo mutation or undo/redo succeeds.

#### Scenario: Edit a todo title successfully
- **WHEN** the user saves a new non-empty title for an existing todo item
- **THEN** the system updates that todo item to show the trimmed title

#### Scenario: Reject an empty edited title
- **WHEN** the user saves an edited title that is empty or contains only whitespace
- **THEN** the system keeps the todo item's previous saved title unchanged, keeps the item in edit mode with the draft preserved, and shows visible validation feedback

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

### Requirement: Clear todos in bulk
The system SHALL provide actions to clear all todos and to clear completed todos. The clear-all action MUST be available only when at least one todo exists. The clear-completed action MUST be available only when at least one completed todo exists. When an action is unavailable, the system MUST keep the action visible but inactive.

#### Scenario: Clear all todos
- **WHEN** the user activates clear-all while at least one todo exists
- **THEN** the system removes every todo item from the list

#### Scenario: Clear completed todos
- **WHEN** the user activates clear-completed while at least one completed todo exists
- **THEN** the system removes only completed todo items and keeps incomplete todo items unchanged

#### Scenario: Inactive bulk action
- **WHEN** no todo exists or no completed todo exists for the corresponding bulk action
- **THEN** the system shows that bulk action as inactive and does not change the todo list

### Requirement: Undo and redo todo mutations
The system SHALL allow a user to undo and redo todo mutations, including create, title edit, completion toggle, delete, clear all, and clear completed. Undo MUST restore the previous todo state for the last applied mutation, and redo MUST reapply the last undone mutation. The system MUST provide undo and redo through keyboard shortcuts and visible controls with shortcut hints. A new todo mutation after undo MUST clear the redo history. Undo/redo history MUST be in-memory only and MUST NOT be required after reload.

#### Scenario: Undo a todo mutation
- **WHEN** the user performs a todo mutation and then invokes undo
- **THEN** the system restores the todo list to the state before that mutation

#### Scenario: Redo an undone mutation
- **WHEN** the user undoes a todo mutation and then invokes redo
- **THEN** the system reapplies the undone mutation

#### Scenario: New mutation clears redo history
- **WHEN** the user undoes a todo mutation and then performs a new todo mutation
- **THEN** the system applies the new mutation and makes the previously undone mutation unavailable for redo

#### Scenario: Unavailable undo or redo
- **WHEN** there is no todo mutation to undo or redo
- **THEN** the system shows the corresponding control as inactive and does not change the todo list

### Requirement: Persist todos across sessions
The system SHALL persist todo items locally so they remain available after the user closes and reopens the app in the same browser. The system MUST persist the current todo items and their completion states. The system MUST NOT require undo/redo history to persist across reloads.

#### Scenario: Todos remain after reload
- **WHEN** the user has created or changed todo items and then reloads or reopens the app
- **THEN** the system displays the previously saved todo items with their titles and completion states
