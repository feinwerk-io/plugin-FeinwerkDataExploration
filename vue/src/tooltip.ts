/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * A text as an element's title: Matomo's tooltip puts the title into the page as HTML, where
 * "&param" of a URL is a sign and "<b>" is gone. Written so that the tooltip shows the text itself;
 * a text HTML leaves as it is stays, as screen readers read the title, too.
 */
export function titleText(text: string): string {
  if (!/[&<]/.test(text)) {
    return text;
  }
  // a template's content is inert: nothing in it runs or loads
  const template = document.createElement('template');
  template.innerHTML = text;
  return template.content.textContent === text
    ? text
    : text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

/**
 * Closes Matomo's tooltip (jQuery UI) of an element that is clicked: it would stay until pointer
 * or focus leave the element, and over what the click shows there. Said to jQuery's own handlers,
 * which hear no focusout made by a script, and only to the element, as the pointer does not leave
 * the widget around it.
 */
export function closeTooltip(clicked: HTMLElement): void {
  const { jQuery } = window as unknown as {
    jQuery?: (element: HTMLElement) => { triggerHandler: (type: string) => void },
  };
  if (jQuery) {
    ['mouseleave', 'focusout'].forEach((type) => jQuery(clicked).triggerHandler(type));
  }
  // closing gives the element its title back, which would open the next one
  clicked.removeAttribute('title');
}
