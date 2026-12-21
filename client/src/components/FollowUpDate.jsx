// A follow-up date that stands out once it has passed.
import { formatDate, isPastDay } from '../utils/formatDate.js';

/** @param {{ date: string | null | undefined }} props an API date */
export default function FollowUpDate({ date }) {
  if (!date || !isPastDay(date)) return <span>{formatDate(date)}</span>;

  // The word matters: colour alone would be missed by some users.
  return <span className="overdue">{formatDate(date)} (overdue)</span>;
}
