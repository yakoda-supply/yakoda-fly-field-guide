export default function SavedFlyButton({ fly, saved, onAdd, className, options = {} }) {
  return <button className={`save-fly-button ${className ?? ''}`} data-list-action="save" data-saved={saved ? 'true' : undefined} onClick={() => onAdd(fly, options)}
    aria-label={saved ? `${fly.name} is in my list; choose another variant` : `Add ${fly.name} to my list`}>
    {saved ? '✓ In my list' : '+ Add to my list'}
  </button>;
}
