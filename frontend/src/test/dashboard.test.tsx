import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('Joineazy Round 2 — Student, Group & Assignment Management', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('validates login/register forms, persists JWT-style session, and clears it on logout', async () => {
    render(<App />);

    // Invalid login shows clear error
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'invalid-email' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText(/valid email address/i)).toBeInTheDocument();

    // Register a new student
    fireEvent.click(screen.getByRole('tab', { name: 'Register' }));
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Priya Nair' },
    });
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'priya@student.joineazy.edu' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Priya Nair/i)).toBeInTheDocument();
    });
    expect(localStorage.getItem('joineazy_auth_token_v2')).toBeTruthy();

    // Logout clears JWT token
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(localStorage.getItem('joineazy_auth_token_v2')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('handles student no-group prompt, group creation as leader, and group submission acknowledgement', async () => {
    render(<App />);

    // Autofill Kabir (student-5, not in any group in CS301) and sign in
    fireEvent.click(screen.getByRole('button', { name: /Kabir/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Kabir Verma/i)).toBeInTheDocument();
    });

    // Click CS301 course card
    fireEvent.click(screen.getByText('Modern Frontend Engineering'));

    // Should see "no group" message on Group assignment
    expect(
      screen.getByText(/You are not part of any group\. Create or join one to submit this assignment\./i)
    ).toBeInTheDocument();

    // Open Create or Join Group modal & create a new group
    const createJoinButtons = screen.getAllByRole('button', { name: /Create or Join Group/i });
    fireEvent.click(createJoinButtons[0]);

    const groupInput = screen.getByLabelText('New group name');
    fireEvent.change(groupInput, { target: { value: 'Team Rocket' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Group' }));

    // Kabir is now leader of Team Rocket and can submit group assignment
    expect(screen.getByText(/Your Group: Team Rocket/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Submit Group Assignment/i }));

    // Two-step confirmation
    fireEvent.click(screen.getByRole('button', { name: 'Yes, I have submitted' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Submit/i }));

    // Group acknowledgement message with leader name
    expect(screen.getByText(/Acknowledged by/i)).toBeInTheDocument();
    expect(screen.getAllByText('Kabir Verma').length).toBeGreaterThanOrEqual(2);
  });

  it('allows a professor to open a course, create an assignment, and view drill-down tracking', async () => {
    render(<App />);

    // Autofill Professor Ananya and sign in
    fireEvent.click(screen.getByRole('button', { name: /Professor \(Ananya\)/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText(/Welcome, Dr\. Ananya Sharma/i)).toBeInTheDocument();
    });

    // Open CS301
    fireEvent.click(screen.getByText('Modern Frontend Engineering'));
    expect(screen.getByText(/Modern Frontend Engineering — Assignments/i)).toBeInTheDocument();

    // Create new Group assignment
    fireEvent.click(screen.getByRole('button', { name: /Create Assignment/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Title'), {
      target: { value: 'Final Capstone Demo' },
    });
    fireEvent.change(within(dialog).getByLabelText('Description'), {
      target: { value: 'Present your capstone project and upload slides to OneDrive.' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Group' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create Assignment' }));

    expect(screen.getByText('Final Capstone Demo')).toBeInTheDocument();
  });
});
