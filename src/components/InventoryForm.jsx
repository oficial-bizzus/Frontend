
const [f, setF] = useState(() =>
  initial
    ? {
        ...BLANK,
        ...initial,
        price: parseCOP(initial.price),
      }
    : { ...BLANK }
);

const [errs, setErrs] = useState({});

const change = (e) => {
  const { name, value } = e.target;

  setF((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const submit = (e) => {
  e.preventDefault();

  const errors = {};

  if (!f.name.trim()) {
    errors.name = true;
  }

  if (!f.price || Number(f.price) <= 0) {
    errors.price = true;
  }

  if (f.stock === '' || Number(f.stock) < 0) {
    errors.stock = true;
  }

  if (!f.img.trim()) {
    errors.img = true;
  }

  setErrs(errors);

  if (Object.keys(errors).length > 0) {
    return;
  }

  onSave({
    ...f,
    name: f.name.trim(),
    price: formatCOP(f.price),
    stock: Number(f.stock),
    s: Number(f.s) || 5,
  });
};
