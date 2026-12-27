import {
  STATES_LIST,
  UNION_TERRITORIES_LIST,
  getDistrictsByState,
  resolveStateName,
} from '../data/indiaStatesDistricts';

export function StateSelectField({
  value,
  onChange,
  label,
  className = '',
  labelClassName = '',
  placeholder = 'Select State / UT',
  id,
  name = 'state',
}) {
  const canonicalState = resolveStateName(value) || '';

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <select
        id={id}
        name={name}
        className={className}
        value={canonicalState}
        onChange={(e) => onChange(e.target.value)}
        aria-label="State"
      >
        <option value="">{placeholder}</option>
        <optgroup label="States (28)">
          {STATES_LIST.map((stateName) => (
            <option key={stateName} value={stateName}>
              {stateName}
            </option>
          ))}
        </optgroup>
        <optgroup label="Union Territories (8)">
          {UNION_TERRITORIES_LIST.map((utName) => (
            <option key={utName} value={utName}>
              {utName}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}

export function DistrictSelectField({
  state,
  value,
  onChange,
  label,
  className = '',
  labelClassName = '',
  placeholder = 'Select District',
  noStatePlaceholder = 'Select state first',
  id,
  name = 'district',
}) {
  const districts = getDistrictsByState(state);
  const hasState = districts.length > 0;
  const safeValue = hasState && districts.includes(value) ? value : '';

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      <select
        id={id}
        name={name}
        className={`${className}${!hasState ? ' opacity-70 cursor-not-allowed' : ''}`}
        value={safeValue}
        disabled={!hasState}
        onChange={(e) => onChange(e.target.value)}
        aria-label="District"
      >
        <option value="">{hasState ? placeholder : noStatePlaceholder}</option>
        {districts.map((districtName) => (
          <option key={districtName} value={districtName}>
            {districtName}
          </option>
        ))}
      </select>
    </div>
  );
}
