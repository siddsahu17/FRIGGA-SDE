// A coloured label for an application's status.
import { STATUSES } from '../utils/constants.js';

/** @param {{ status: string }} props one of the values in STATUSES */
export default function StatusBadge({ status }) {
  const { label } = STATUSES.find((option) => option.value === status);
  return <span className={`badge badge-${status}`}>{label}</span>;
}
