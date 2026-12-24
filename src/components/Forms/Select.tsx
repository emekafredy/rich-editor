import { ChevronDown, ChevronUp } from "lucide-react";
import { FC, useState } from "react";
import { FormSelectType } from "../../types/form";

export const Select: FC<FormSelectType> = ({
  formLabel,
  optionsData,
  selected,
  setSelected,
}) => {
  const [open, setOpen] = useState(false);

  const handleSelectChange = (provider: string) => {
    setSelected(provider);
    setOpen(false);
  };

  return (
    <div className="mb-4 mt-8 w-full">
      <label
        className="mb-2 block text-xs font-medium uppercase text-gray-600 dark:text-gray-400"
        htmlFor={formLabel}
      >
        {formLabel}
      </label>
      <div
        onClick={() => setOpen((prev) => !prev)}
        className="flex cursor-pointer items-center justify-between rounded border border-gray-300 bg-white p-2 text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
      >
        {selected || "Select a provider"}
        {open ? <ChevronUp /> : <ChevronDown />}
      </div>
      <ul
        className={`mt-2 overflow-y-auto rounded bg-white shadow-md transition-all duration-500 dark:bg-gray-900 ${
          open ? "z-[50] max-h-40" : "max-h-0"
        } `}
      >
        {optionsData?.map((data, i) => {
          return (
            <li
              key={i}
              className={`cursor-pointer p-2 text-gray-900 dark:text-gray-100 ${
                selected === data
                  ? "bg-purple-50 dark:bg-gray-700"
                  : "hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
              onClick={() => handleSelectChange(data)}
            >
              {data}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
