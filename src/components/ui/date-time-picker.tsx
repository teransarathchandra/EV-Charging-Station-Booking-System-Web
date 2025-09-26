"use client";

import { format } from "date-fns";
import { Calendar as CalendarIcon, Clock } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface DateTimePickerProps {
  value?: Date | undefined;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showTimeSelect?: boolean;
}

interface DatePickerProps {
  value?: Date | undefined;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

interface TimePickerProps {
  value?: string;
  onChange?: (time: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  className,
  showTimeSelect = false,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    value
  );
  const [timeValue, setTimeValue] = React.useState<string>("");

  React.useEffect(() => {
    setSelectedDate(value);
    if (value) {
      setTimeValue(format(value, "HH:mm"));
    }
  }, [value]);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) {
      setSelectedDate(undefined);
      onChange?.(undefined);
      return;
    }

    let newDate = date;
    if (showTimeSelect && timeValue) {
      const [hours, minutes] = timeValue.split(":").map(Number);
      newDate = new Date(date);
      newDate.setHours(hours, minutes);
    }

    setSelectedDate(newDate);
    onChange?.(newDate);
  };

  const handleTimeChange = (time: string) => {
    setTimeValue(time);
    if (selectedDate && time) {
      const [hours, minutes] = time.split(":").map(Number);
      const newDate = new Date(selectedDate);
      newDate.setHours(hours, minutes);
      setSelectedDate(newDate);
      onChange?.(newDate);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          variant="outline"
          className={cn(
            "h-11 w-full justify-start text-left font-normal",
            !selectedDate && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? (
            showTimeSelect ? (
              format(selectedDate, "PPP 'at' HH:mm")
            ) : (
              format(selectedDate, "PPP")
            )
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <div className="space-y-3 p-3">
          <Calendar
            required
            mode="single"
            selected={selectedDate}
            onSelect={date => handleDateSelect(date)}
          />
          {showTimeSelect && (
            <div className="border-t pt-3">
              <div className="space-y-2">
                <label className="text-muted-foreground flex items-center gap-1 text-xs font-medium">
                  <Clock className="h-3 w-3" />
                  Time
                </label>
                <div className="flex items-center space-x-2">
                  <Select
                    value={timeValue ? timeValue.split(":")[0] : ""}
                    onValueChange={hour => {
                      const currentMinute = timeValue
                        ? timeValue.split(":")[1]
                        : "00";
                      handleTimeChange(`${hour}:${currentMinute}`);
                    }}
                  >
                    <SelectTrigger className="w-[70px]">
                      <SelectValue placeholder="00" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => (
                        <SelectItem key={i} value={i.toString()}>
                          {i.toString().padStart(2, "0")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-muted-foreground">:</span>
                  <Select
                    value={timeValue ? timeValue.split(":")[1] : ""}
                    onValueChange={minute => {
                      const currentHour = timeValue
                        ? timeValue.split(":")[0]
                        : "00";
                      handleTimeChange(`${currentHour}:${minute}`);
                    }}
                  >
                    <SelectTrigger className="w-[70px]">
                      <SelectValue placeholder="00" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 60 }, (_, i) => (
                        <SelectItem key={i} value={i.toString()}>
                          {i.toString().padStart(2, "0")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled = false,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          variant="outline"
          className={cn(
            "h-11 w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          required
          mode="single"
          selected={value}
          onSelect={date => onChange?.(date)}
        />
      </PopoverContent>
    </Popover>
  );
}

export function TimePicker({
  value = "",
  onChange,
  placeholder = "Select time",
  disabled = false,
  className,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Parse the current time value
  const [hours, minutes] = value ? value.split(":") : ["", ""];

  const handleTimeChange = (newHours: string, newMinutes: string) => {
    if (newHours && newMinutes) {
      const timeString = `${newHours.padStart(2, "0")}:${newMinutes.padStart(2, "0")}`;
      onChange?.(timeString);
    }
  };

  const handleHourChange = (newHours: string) => {
    handleTimeChange(newHours, minutes || "00");
  };

  const handleMinuteChange = (newMinutes: string) => {
    handleTimeChange(hours || "00", newMinutes);
  };

  // Generate hour options (0-23)
  const hourOptions = Array.from({ length: 24 }, (_, i) => ({
    value: i.toString(),
    label: i.toString().padStart(2, "0"),
  }));

  // Generate minute options (0-59)
  const minuteOptions = Array.from({ length: 60 }, (_, i) => ({
    value: i.toString(),
    label: i.toString().padStart(2, "0"),
  }));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          disabled={disabled}
          variant="outline"
          className={cn(
            "h-11 w-full justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          <Clock className="mr-2 h-4 w-4" />
          {value ? (
            format(new Date(`2000-01-01T${value}`), "HH:mm")
          ) : (
            <span>{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3">
        <div className="flex items-center space-x-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <label className="text-muted-foreground text-xs font-medium">
                Hour
              </label>
              <Select value={hours} onValueChange={handleHourChange}>
                <SelectTrigger className="w-[70px]">
                  <SelectValue placeholder="00" />
                </SelectTrigger>
                <SelectContent>
                  {hourOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-muted-foreground text-xs font-medium">
                Minute
              </label>
              <Select value={minutes} onValueChange={handleMinuteChange}>
                <SelectTrigger className="w-[70px]">
                  <SelectValue placeholder="00" />
                </SelectTrigger>
                <SelectContent>
                  {minuteOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
