// Stick position: -1..1 on each axis, y grows upwards
export interface IJoystickUpdateEvent {
  x: number
  y: number
}

export interface JoystickComponentProps {
  onMove: (event: IJoystickUpdateEvent) => void
  onStop: () => void
}
