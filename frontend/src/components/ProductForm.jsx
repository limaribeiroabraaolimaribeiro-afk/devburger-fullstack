import { yupResolver } from '@hookform/resolvers/yup';
import { ImageIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Select from 'react-select';
import styled from 'styled-components';
import { centsToInput } from '../utils/money.js';
import { productSchema } from '../utils/productSchema.js';
import { Button } from './Button.jsx';
import { Field, FieldBox, FieldError } from './Field.jsx';

const Form = styled.form`
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  padding: 28px;
  border-radius: 20px;
  color: ${({ theme }) => theme.colors.white};
  background: ${({ theme }) => theme.colors.sidebar};

  ${({ theme }) => theme.mobile} {
    padding: 20px;
  }
`;

const Upload = styled.label`
  position: relative;
  display: flex !important;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 10px 14px;
  border: 1px dashed ${({ theme }) => theme.colors.white};
  border-radius: 5px;
  cursor: pointer;
  overflow-wrap: anywhere;

  /* Continua acessível pelo teclado; display:none tiraria o campo do foco. */
  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  &:focus-within {
    outline: 3px solid ${({ theme }) => theme.colors.lime};
  }

  img {
    width: 72px;
    height: 56px;
    object-fit: contain;
  }
`;

const Check = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;

  input {
    width: 20px;
    height: 20px;
    accent-color: ${({ theme }) => theme.colors.purple};
  }
`;

function usePreview(file) {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a URL precisa ser revogada
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [file]);
  return preview;
}

/** Mesmo formulário para criar e editar; ao editar, a imagem é opcional. */
export function ProductForm({ product, categories, submitLabel, onSubmit }) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(productSchema(Boolean(product))),
    defaultValues: {
      name: product?.name ?? '',
      price: product ? centsToInput(product.price) : '',
      category: product?.category ?? null,
      offer: product?.offer ?? false,
      file: undefined,
    },
  });
  const file = useWatch({ control, name: 'file' })?.[0];
  const preview = usePreview(file) ?? product?.url;

  function submit({ name, price, category, offer, file: files }) {
    const data = new FormData();
    data.append('name', name);
    data.append('price', price);
    data.append('category_id', category.id);
    data.append('offer', offer);
    if (files?.[0]) data.append('file', files[0]);
    return onSubmit(data);
  }

  return (
    <Form onSubmit={handleSubmit(submit)} noValidate>
      <Field
        label="Nome"
        placeholder="Ex.: X-Bacon"
        error={errors.name}
        {...register('name')}
      />
      <Field
        label="Preço (R$)"
        inputMode="decimal"
        placeholder="0,00"
        error={errors.price}
        {...register('price')}
      />
      <FieldBox>
        <Upload>
          {preview ? (
            <img src={preview} alt="Prévia do produto" />
          ) : (
            <ImageIcon size={24} aria-hidden="true" />
          )}
          <span>{file?.name ?? 'Upload do produto'}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            {...register('file')}
          />
        </Upload>
        <FieldError>{errors.file?.message}</FieldError>
      </FieldBox>
      <FieldBox>
        <label htmlFor="category">Categoria</label>
        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              inputId="category"
              options={categories}
              getOptionLabel={({ name }) => name}
              getOptionValue={({ id }) => String(id)}
              placeholder="Categorias"
              noOptionsMessage={() => 'Nenhuma categoria'}
              styles={{
                control: (base) => ({ ...base, minHeight: 48 }),
                option: (base) => ({ ...base, color: '#1e1e1e' }),
              }}
              theme={(base) => ({
                ...base,
                colors: {
                  ...base.colors,
                  primary25: '#eadcef',
                  primary: '#c9a3d3',
                },
              })}
            />
          )}
        />
        <FieldError>{errors.category?.message}</FieldError>
      </FieldBox>
      <Check>
        <input type="checkbox" {...register('offer')} />
        Produto em oferta?
      </Check>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Salvando...' : submitLabel}
      </Button>
    </Form>
  );
}
