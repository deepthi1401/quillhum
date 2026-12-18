const P = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/', SHARED = P + 'en_GB/vctk/medium/en_GB-vctk-medium.onnx';
const solo = (id, name, who, accent) => ({ id, name, who, accent, url: `${P}en_US/${id}/medium/en_US-${id}-medium.onnx`, size: 63221984 });
// These share a single download. Speaker ages (19 to 28) come from the VCTK corpus speaker list.
const vctk = (speaker, name, who, accent) => ({ id: speaker, speaker, name, who, accent, url: SHARED, size: 76972979 });
export const VOICES = [
  solo('hfc_female', 'Clara', 'Woman', 'American'), solo('hfc_male', 'Henry', 'Man', 'American'),
  vctk('p361', 'Mia', 'Woman', 'American'), vctk('p360', 'Noah', 'Man', 'American'),
  vctk('p330', 'Zoe', 'Woman', 'American'), solo('ryan', 'Ryan', 'Man', 'American'),
  vctk('p301', 'Harper', 'Woman', 'American'), vctk('p232', 'Oliver', 'Man', 'British'),
  vctk('p228', 'Lily', 'Woman', 'British'), vctk('p374', 'Jack', 'Man', 'Australian'),
  vctk('p276', 'Sophie', 'Woman', 'British'), vctk('p245', 'Finn', 'Man', 'Irish'),
  vctk('p248', 'Priya', 'Woman', 'Indian'), vctk('p316', 'Ethan', 'Man', 'Canadian'),
  vctk('p288', 'Erin', 'Woman', 'Irish'),
];
