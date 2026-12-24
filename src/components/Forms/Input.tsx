import { FC } from "react";
import { InputType } from "../../types/form";

export const Input: FC<InputType> = ({
  formLabel,
  inputType,
  value,
  setValue,
  formTitle,
  errors,
  setErrors,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrors({});
    setValue(e.target.value);
  };
  return (
    <div className="mb-4">
      <label
        className="mb-2 block text-xs font-medium uppercase text-gray-600 dark:text-gray-400"
        htmlFor={formTitle}
      >
        {formLabel}
      </label>

      <input
        className="w-full appearance-none rounded border border-gray-300 bg-white px-3 py-2 leading-tight text-gray-900 placeholder-gray-400 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500"
        id={formTitle}
        type={inputType}
        placeholder=""
        value={value ?? ""}
        onChange={handleChange}
      />
      {errors[formTitle] && (
        <label
          className="mb-2 block text-xs font-medium leading-4 text-red-600 dark:text-red-400"
          htmlFor={formTitle}
        >
          {errors[formTitle]}
        </label>
      )}
    </div>
  );
};
