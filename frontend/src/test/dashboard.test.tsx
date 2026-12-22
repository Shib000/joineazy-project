import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('Joineazy Assignment & Review Dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders login screen with seeded admins and students', () => {
    render(<App />);
    expect(screen.getByText('Dr. Ananya Sharma')).toBeInTheDocument();
    expect(screen.getByText('Prof. Vikram Mehta')).toBeInTheDocument();
    expect(screen.getByText('Aarav Patel')).toBeInTheDocument();
    expect(screen.getByText('Kabir Verma')).toBeInTheDocument();
  });

  it('allows a student to complete the two-step submission flow and persists to localStorage', async () => {
    render(<App />);

    // Log in as Aarav Patel (student-1)
    fireEvent.click(screen.getByText('Aarav Patel'));

    // Wait for loading skeleton to clear
    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Aarav Patel/i)).toBeInTheDocument();
    });

    // Aarav initially has 3 of 5 submitted
    expect(screen.getByText('3 of 5 submitted')).toBeInTheDocument();

    // Click "Submit Assignment" on an unsubmitted assignment
    const submitButtons = screen.getAllByRole('button', { name: 'Submit Assignment' });
    expect(submitButtons.length).toBeGreaterThan(0);
    fireEvent.click(submitButtons[0]);

    // Step 1: "Yes, I have submitted"
    const step1Button = screen.getByRole('button', { name: 'Yes, I have submitted' });
    fireEvent.click(step1Button);

    // Step 2: Final confirmation dialog -> "Confirm & Submit"
    expect(screen.getByText('Final Confirmation')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm & Submit/i }));

    // Progress updates to 4 of 5 submitted
    expect(screen.getByText('4 of 5 submitted')).toBeInTheDocument();
    expect(localStorage.getItem('joineazy_dashboard_state_v1')).toBeTruthy();
  });

  it('shows admins only their own created assignments and allows creating & deleting assignments', async () => {
    render(<App />);

    // Log in as Dr. Ananya Sharma (admin-1)
    fireEvent.click(screen.getByText('Dr. Ananya Sharma'));

    await waitFor(() => {
      expect(screen.getByText(/Dr\. Ananya Sharma — Course Dashboard/i)).toBeInTheDocument();
    });

    // Sees admin-1's assignment, does NOT see admin-2's assignment
    expect(screen.getByText('React Component Architecture & Hooks')).toBeInTheDocument();
    expect(
      screen.queryByText('System Design: Caching & Rate Limiting')
    ).not.toBeInTheDocument();

    // Create a new assignment
    fireEvent.click(screen.getByRole('button', { name: /Create Assignment/i }));
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'TypeScript Generics Workshop' },
    });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Complete all generic utility type exercises.' },
    });
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create Assignment' }));

    expect(screen.getByText('TypeScript Generics Workshop')).toBeInTheDocument();

    // Delete the newly created assignment
    fireEvent.click(
      screen.getByRole('button', { name: 'Delete TypeScript Generics Workshop' })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete Assignment' }));

    expect(screen.queryByText('TypeScript Generics Workshop')).not.toBeInTheDocument();
  });
});
