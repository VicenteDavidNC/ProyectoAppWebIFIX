"use client";

import { useEffect, useState } from "react";

interface LocalTimeProps {
  date: Date | string;
  showDate?: boolean;
  showTime?: boolean;
  locale?: string;
  formatOptions?: Intl.DateTimeFormatOptions;
}

export function LocalTime({
  date,
  showDate = false,
  showTime = true,
  locale = "es-MX",
  formatOptions,
}: LocalTimeProps) {
  const [formatted, setFormatted] = useState<string>("");

  useEffect(() => {
    const d = typeof date === "string" ? new Date(date) : date;

    let options: Intl.DateTimeFormatOptions = formatOptions || {};
    if (!formatOptions) {
      if (showDate && showTime) {
        options = {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        };
      } else if (showDate) {
        options = {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        };
      } else {
        options = {
          hour: "2-digit",
          minute: "2-digit",
        };
      }
    }

    setFormatted(d.toLocaleString(locale, options));
  }, [date, showDate, showTime, locale, formatOptions]);

  if (!formatted) {
    return <span className="opacity-40 animate-pulse">...</span>;
  }

  return <span>{formatted}</span>;
}
