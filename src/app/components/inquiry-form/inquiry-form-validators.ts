import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

export const inquiryValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const inquiryType = control.get('inquiryType')?.value;
  const sequenceNumber = control.get('sequenceNumber')?.value;
  const plateNumbers = control.get('plateNumbers')?.value;
  const plateLetters = control.get('plateLetters')?.value;

  if (inquiryType === 'sequence') {
    if (!isNonEmptyString(sequenceNumber)) {
      return { sequenceNumberRequired: true };
    }

    if (!/^[0-9]{10}$/.test(sequenceNumber.trim())) {
      return { sequenceNumberInvalid: true };
    }

    return null;
  }

  if (inquiryType === 'plate') {
    const errors: ValidationErrors = {};

    if (!isNonEmptyString(plateNumbers)) {
      errors['plateNumberRequired'] = true;
    }

    if (!isNonEmptyString(plateLetters)) {
      errors['plateLettersRequired'] = true;
    } else {
      const letters = plateLetters.trim();

      if (letters.length !== 3) {
        errors['plateLettersLength'] = true;
      } else if (!/^[A-Za-z]{3}$/.test(letters)) {
        errors['plateLettersFormat'] = true;
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  }

  return null;
};

export function pastDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: unknown = control.value;

    if (value === null || value === undefined || value === '') {
      return null;
    }

    if (typeof value !== 'string') {
      return { invalidDate: true };
    }

    const selectedDate = new Date(`${value}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return { invalidDate: true };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate >= today ? { futureDateNotAllowed: true } : null;
  };
}
