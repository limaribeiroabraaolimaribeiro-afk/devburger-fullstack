import { useId } from 'react';
import styled from 'styled-components';

export const FieldBox = styled.div`
  width: 100%;

  label {
    display: block;
    margin-bottom: 6px;
    font-size: 16px;
    font-weight: 500;
  }

  input:not([type='checkbox'], [type='file'], [role='combobox']) {
    width: 100%;
    height: 48px;
    padding: 0 14px;
    border: 2px solid transparent;
    border-radius: 5px;
    background: #fff;
    color: ${({ theme }) => theme.colors.black};
    font-size: 16px;

    &::placeholder {
      color: #686868;
      opacity: 1;
    }

    &[aria-invalid='true'] {
      border-color: #ff6b6b;
    }
  }

  ${({ theme }) => theme.mobile} {
    label {
      margin-bottom: 4px;
      font-size: 14px;
    }
  }
`;

export const FieldError = styled.p`
  min-height: 22px;
  color: #ff8a8a;
  font-size: 13px;
  line-height: 22px;

  ${({ theme }) => theme.mobile} {
    min-height: 12px;
    line-height: 18px;
  }
`;

/** Input ligado ao React Hook Form, com rótulo e erro acessíveis. */
export function Field({ label, error, ...input }) {
  const id = useId();
  return (
    <FieldBox>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-error`}
        {...input}
      />
      <FieldError id={`${id}-error`}>{error?.message}</FieldError>
    </FieldBox>
  );
}
