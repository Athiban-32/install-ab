// Shared experiment definition: used by the browser app and the traffic simulator,
// so the flag key, variation values and metric event name cannot drift apart.

export const FLAG_KEY = 'install_section';

// Multivariate flag values. `one_liner` is the control (the flag's own value);
// `steps` and `os_picker` are the two variations created in the dashboard.
export const VARIANTS = ['one_liner', 'steps', 'os_picker'];
export const CONTROL = 'one_liner';

// Primary metric. The Flagsmith metric's event name must match this exactly.
export const CONVERSION_EVENT = 'install_command_copied';

export function normaliseVariant(value) {
  return VARIANTS.includes(value) ? value : CONTROL;
}
