export function hasSourceTag(fly, value) {
  return (fly.sourceTags ?? []).some(tag => tag.toLowerCase() === value.toLowerCase());
}

export function collectionLabels(fly) {
  return ['originals', 'essentials'].filter(tag => hasSourceTag(fly, tag));
}

export function flyTypeTag(type) {
  return { 'Dry flies': 'dry fly', Nymphs: 'nymph', Streamers: 'streamer' }[type];
}
