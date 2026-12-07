import { Component, computed, input } from '@angular/core';

/** Sales WhatsApp number, digits only with country code (wa.me format). */
export const WHATSAPP_NUMBER = '919030515871';

/** A wa.me link that opens a chat with a prefilled enquiry about `project`. */
export function whatsappLink(project: string): string {
  const text = `Hi, I'm interested in ${project}. Please share more details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/**
 * Floating "Chat on WhatsApp" button (bottom-right). Hidden at ≤640px, where each page's
 * bottom bar carries a WhatsApp link instead.
 */
@Component({
  selector: 'app-whatsapp',
  templateUrl: './whatsapp.html',
  styleUrl: './whatsapp.css',
})
export class Whatsapp {
  readonly project = input.required<string>();
  protected readonly href = computed(() => whatsappLink(this.project()));
}
