'use client';
import type { ComponentProps } from 'react';

// Opens WhatsApp. It is a button and not a link, because Google Analytics can record the address of links people press,
// and this address holds the names and the message.
export function WhatsAppButton({ href, onClick, ...rest }: ComponentProps<'button'> & { href: string }) {
  return <button type="button" {...rest} onClick={e => {
    onClick?.(e);
    if (!e.defaultPrevented) window.open(href, '_blank', 'noopener');
  }} />;
}
