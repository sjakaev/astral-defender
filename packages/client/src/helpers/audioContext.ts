let audioContext: AudioContext | undefined

// One context for the whole page: browsers limit how many can be alive,
// and every game start used to create a new one that was never closed
export const getAudioContext = () => {
  audioContext ??= new AudioContext()

  return audioContext
}
