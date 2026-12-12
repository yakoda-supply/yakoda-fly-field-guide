import ArrowUpRight from './ArrowUpRight.jsx';
import { collectionLabels } from '../lib/catalog-tags.js';

export default function FlyCardCopy({ fly }) {
  return <span className="discovery-copy">
    <span className="eyebrow">{collectionLabels(fly).join(' / ')} <span aria-hidden="true">·</span> {fly.type}</span>
    <span className="discovery-title">{fly.name}</span>
    <span className="discovery-invitation">Explore the pattern <ArrowUpRight /></span>
  </span>;
}
