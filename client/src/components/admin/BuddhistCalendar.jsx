import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { format } from "date-fns";
import { addYears } from "date-fns";
import { FaCalendarAlt } from "react-icons/fa";

const BuddhistCalendar = ({ selectedDate, onDateChange }) => {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const convertToBuddhistYear = (date) => {
    if (!date) return "";
    return format(addYears(date, 543), "d/M/yyyy"); // แปลง ค.ศ. เป็น พ.ศ.
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={convertToBuddhistYear(selectedDate)}
        className="border rounded w-full p-2 bg-white cursor-pointer"
        readOnly
        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
      />
      <FaCalendarAlt
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
        onClick={() => setIsCalendarOpen(!isCalendarOpen)}
      />
      {isCalendarOpen && (
        <div className="absolute mt-1 bg-white shadow-lg z-10">
          <Calendar
            onChange={(date) => {
              onDateChange(date);
              setIsCalendarOpen(false);
            }}
            value={selectedDate}
            locale="th-TH"
          />
        </div>
      )}
    </div>
  );
};

export default BuddhistCalendar;
