import { Injectable } from '@angular/core';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Honeypot: a hidden field that people leave empty and bots fill. */
  website?: string;
}

/** Sends the contact form to the site's own endpoint (api/contact.js), which holds the mail key. */
@Injectable({
  providedIn: 'root',
})
export class ContactService {
  async sendEmail(data: ContactMessage): Promise<void> {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`Contact request failed (${response.status})`);
  }
}
