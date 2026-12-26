import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';
import { replaceAllWorkspaces } from '../lib/db';

describe('Primary organizer user journey (smoke E2E)', () => {
  beforeEach(async () => {
    window.location.hash = '#/app';
    await replaceAllWorkspaces([]);
  });

  it('creates a member with private contact, adds an announcement, event, and resource, and hides private data in publish preview', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Dashboard loads sample guild from IndexedDB
    expect(await screen.findByRole('heading', { name: 'Starlight Vanguard' })).toBeInTheDocument();
    const sidebar = screen.getByRole('complementary', { name: 'Workspace navigation' });

    // 1. Add a member with a secret private contact
    await user.click(within(sidebar).getByRole('button', { name: 'Roster' }));
    await user.click(screen.getByRole('button', { name: 'Add Member' }));
    const memberDialog = screen.getByRole('dialog', { name: 'Add Roster Member' });
    await user.type(within(memberDialog).getByLabelText('Display name'), 'Nova Testpilot');
    await user.type(within(memberDialog).getByLabelText('Short bio'), 'Scout specialist');
    await user.type(
      within(memberDialog).getByLabelText('Private contact detail'),
      'TOP_SECRET_EMAIL_DO_NOT_PUBLISH'
    );
    await user.click(within(memberDialog).getByRole('button', { name: 'Add Member' }));
    expect(await screen.findByText('Nova Testpilot')).toBeInTheDocument();

    // 2. Create a public announcement
    await user.click(within(sidebar).getByRole('button', { name: 'Announcements' }));
    await user.click(screen.getByRole('button', { name: 'New Announcement' }));
    const annDialog = screen.getByRole('dialog', { name: 'New Announcement' });
    await user.type(within(annDialog).getByLabelText('Title'), 'Journey Test Notice');
    await user.type(within(annDialog).getByLabelText('Body'), 'Welcome aboard the smoke test.');
    await user.click(within(annDialog).getByRole('button', { name: 'Publish Locally' }));
    expect(await screen.findByText('Journey Test Notice')).toBeInTheDocument();

    // 3. Schedule a time-zone-aware event
    await user.click(within(sidebar).getByRole('button', { name: 'Events' }));
    await user.click(screen.getByRole('button', { name: 'Schedule Event' }));
    const evtDialog = screen.getByRole('dialog', { name: 'Schedule Event' });
    await user.type(within(evtDialog).getByLabelText('Event title'), 'Journey Raid Night');
    await user.selectOptions(within(evtDialog).getByLabelText('Event time zone (preserved)'), 'Asia/Tokyo');
    await user.click(within(evtDialog).getByRole('button', { name: 'Create Event' }));
    expect(await screen.findByText('Journey Raid Night')).toBeInTheDocument();

    // 4. Add a validated resource
    await user.click(within(sidebar).getByRole('button', { name: 'Resources' }));
    await user.click(screen.getByRole('button', { name: 'Add Resource' }));
    const resDialog = screen.getByRole('dialog', { name: 'Add Resource' });
    await user.type(within(resDialog).getByLabelText('Title'), 'Journey Field Manual');
    await user.type(
      within(resDialog).getByLabelText('URL (http:// or https://)'),
      'https://example.com/journey-manual'
    );
    await user.click(within(resDialog).getByRole('button', { name: 'Add Resource' }));
    expect(await screen.findByText('Journey Field Manual')).toBeInTheDocument();

    // 5. Inspect Publish Guild Page sanitized JSON preview
    await user.click(within(sidebar).getByRole('button', { name: 'Publish Guild Page' }));
    expect(await screen.findByRole('heading', { name: 'Publish Guild Page' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Sanitized JSON/i }));

    const jsonPre = await screen.findByLabelText('Sanitized public JSON preview');
    expect(jsonPre.textContent).toContain('Nova Testpilot');
    expect(jsonPre.textContent).toContain('Journey Test Notice');
    expect(jsonPre.textContent).toContain('Journey Raid Night');
    expect(jsonPre.textContent).toContain('Journey Field Manual');
    expect(jsonPre.textContent).not.toContain('TOP_SECRET_EMAIL_DO_NOT_PUBLISH');
    expect(jsonPre.textContent).not.toContain('Shadow Pilot (Hidden Sample)');
  });
});
