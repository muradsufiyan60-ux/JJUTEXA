import React from 'react';
import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import type { ClubEvent } from '../../types';
import { formatDisplayDate } from '../../utils/date';
import { MediaImage } from '../common/MediaImage';
import { StatusBadge } from '../common/StatusBadge';

interface EventCardProps {
  event: ClubEvent;
  registeredCount: number;
  onRegister?: (event: ClubEvent) => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  registeredCount,
  onRegister,
}) => {
  const isOpen = event.registrationStatus === 'Open' && registeredCount < event.capacity;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-[#F06427]/40 hover:shadow-card-hover">
      <div className="relative aspect-[16/9] overflow-hidden bg-[#111111]">
        <MediaImage
          src={event.image}
          alt={event.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#111111]/85 px-2.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
            {event.category}
          </span>
          <StatusBadge status={event.timelineStatus} />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F06427]">
              <Calendar className="h-3.5 w-3.5" />
              {formatDisplayDate(event.date)}
            </span>
            <StatusBadge status={event.registrationStatus} />
          </div>

          <h3 className="mt-2 text-lg font-bold leading-snug text-[#111111]">{event.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#6B7280] line-clamp-3">
            {event.description}
          </p>

          <div className="mt-4 space-y-1.5 text-xs text-[#6B7280]">
            <p className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#F06427]" />
              <span>{event.time}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F06427]" />
              <span>{event.location}</span>
            </p>
            <p className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 shrink-0 text-[#F06427]" />
              <span>
                Registrations: <strong className="text-[#111111]">{registeredCount}</strong> /{' '}
                {event.capacity}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-neutral-100 pt-4">
          {onRegister && isOpen ? (
            <button
              type="button"
              onClick={() => onRegister(event)}
              className="w-full rounded-lg bg-[#F06427] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D9541C]"
            >
              Register for Event
            </button>
          ) : (
            <span className="block w-full rounded-lg bg-[#F5F5F5] px-4 py-2 text-center text-xs font-semibold text-[#6B7280]">
              {event.registrationStatus === 'Completed'
                ? 'Event Completed'
                : registeredCount >= event.capacity
                  ? 'Capacity Reached'
                  : `Registration ${event.registrationStatus}`}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
