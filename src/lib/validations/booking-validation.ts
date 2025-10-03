import { differenceInDays } from "date-fns";

export const bookingValidation = {
  isWithinSevenDays: (dateString: string): boolean => {
    if (!dateString) return false;

    const reservationDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffInDays = differenceInDays(reservationDate, today);
    return diffInDays >= 0 && diffInDays <= 7;
  },

  isNotInPast: (dateString: string, timeString: string): boolean => {
    if (!dateString || !timeString) return false;

    const reservationDateTime = new Date(`${dateString}T${timeString}`);
    const now = new Date();

    return reservationDateTime > now;
  },

  canBeCancelled: (reservationDateTime: string): boolean => {
    if (!reservationDateTime) return false;

    const reservationDate = new Date(reservationDateTime);
    const now = new Date();
    const hoursUntilReservation =
      (reservationDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    return hoursUntilReservation >= 12;
  },

  isValidDuration: (duration: number): boolean => {
    return duration >= 15 && duration <= 480;
  },
};
