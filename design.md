# ABN.HOMS Key Authentication App - Design Document

## Overview
A mobile app for code-based authentication system with 1-week activation period per code, admin panel for code generation and management.

## Screen List

### 1. Authentication Screen (Home)
- **Purpose**: Main entry point where users enter their activation codes
- **Content**: 
  - App branding (Welcome ABN.HOMS header with lock icon)
  - Code input field (6-digit code entry with visibility toggle)
  - Get Key button (navigates to admin panel)
  - Authenticate button (validates and activates code)
  - Contact info footer (+905516453111)

### 2. Active Codes Screen
- **Purpose**: Display list of currently active codes with remaining time
- **Content**:
  - List of active codes with:
    - Code value
    - Activation date/time
    - Remaining days/hours
    - Star icon to mark as favorite
    - Delete/revoke button
  - Pull-to-refresh functionality
  - Empty state when no codes active

### 3. Admin Panel Screen
- **Purpose**: Generate and manage activation codes
- **Content**:
  - Input field to specify number of codes to generate (e.g., 10)
  - Generate button (creates 10 random 6-digit codes)
  - List of generated codes with:
    - Code value (copyable)
    - Status (Active/Inactive)
    - Generation timestamp
    - Copy to clipboard button
  - Bulk actions (copy all, export)

## Primary Content and Functionality

### Authentication Flow
1. User opens app → sees Welcome ABN.HOMS screen
2. User enters 6-digit code in input field
3. User taps "Authenticate" button
4. System validates code:
   - If valid: Unlock app for 7 days, show success message, navigate to Active Codes screen
   - If invalid: Show error message, remain on authentication screen
5. After 7 days: Code expires, app locks again

### Code Generation Flow
1. User taps "Get Key" button on authentication screen
2. Navigate to Admin Panel
3. User enters number of codes to generate (e.g., 10)
4. User taps "Generate" button
5. System creates 10 random 6-digit codes
6. Display generated codes in list with copy functionality
7. User can copy individual codes or all codes at once

### Code Management Flow
1. User views Active Codes screen
2. For each active code:
   - Display remaining activation time (days/hours)
   - Option to mark as favorite (star icon)
   - Option to delete/revoke code
3. Pull-to-refresh to update remaining times

## Key User Flows

### Flow 1: First-Time User Authentication
- User launches app → Authentication screen
- Enters code received from admin → Taps Authenticate
- Code validated → App unlocks for 7 days
- Redirected to Active Codes screen showing the activated code
- Contact info visible at bottom for support

### Flow 2: Admin Code Generation
- User taps "Get Key" → Admin Panel
- Enters "10" in quantity field → Taps Generate
- System creates 10 random 6-digit codes
- User can copy codes individually or export all
- Codes ready to distribute to users

### Flow 3: Code Expiration Management
- User on Active Codes screen
- Each code shows remaining time (e.g., "6 days 12 hours")
- As time passes, countdown updates
- When code expires (0 days): Code removed from list, app locks
- User must enter new code to re-authenticate

## Color Choices

- **Primary**: Dark blue (#1a2332) - Professional, secure feel
- **Accent**: Light blue (#4a9eff) - Call-to-action buttons
- **Background**: Very dark (#0f1419) - Night mode aesthetic
- **Surface**: Dark gray (#1e2838) - Cards and input fields
- **Text Primary**: White (#ffffff) - Main text
- **Text Secondary**: Light gray (#a0a0a0) - Secondary text
- **Success**: Green (#22c55e) - Confirmation messages
- **Error**: Red (#ef4444) - Error messages
- **Border**: Dark gray (#334155) - Subtle dividers

## Interaction Patterns

- **Button Press**: Scale down slightly (0.97) with haptic feedback
- **Code Input**: Real-time validation feedback
- **Loading States**: Spinner during code validation
- **Success/Error**: Toast notifications with appropriate colors
- **Favorites**: Star icon toggle with haptic feedback
