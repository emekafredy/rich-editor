import { validateUrl } from "./utils";

export const validateInputUrl = (url, provider, newErrors) => {
  let valid = true;
  const value = url.trim();

  if (!value) {
    valid = false;
    newErrors[provider] = `: ${provider} url is required`;
    return valid;
  }

  const isValid = validateUrl(value, provider);

  if (!isValid) {
    valid = false;
    newErrors[provider] = `: ${provider} url is not valid`;
  }

  return valid;
};
