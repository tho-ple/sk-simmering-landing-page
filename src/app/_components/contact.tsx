type Props = {
  name: string;
  email: string;
  mobil?: string;
};

export function Kontakt({ name, email, mobil }: Props) {
    return (
        <section className="flex flex-col items-center justify-center px-6 py-16 bg-white dark:bg-gray-900 w-full max-w-4xl mx-auto rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200">Kontakt</h2>
        <p className="mt-2 text-lg text-center text-gray-600 dark:text-gray-300">Bei Fragen oder Interesse melde dich gerne!</p>
        {name && (
          <div className="mt-6 text-center">
            <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{name}</p>
            {email && <p className="mt-3 text-lg">📧 <strong>E-Mail:</strong> <a href={`mailto:${email}`} className="text-blue-500 dark:text-blue-400 hover:underline">{email}</a></p>}
            {mobil && <p className="mt-2 text-lg">📞 <strong>Mobil:</strong> <a href={`tel:${mobil.replace(/\s/g, '')}`} className="text-blue-500 dark:text-blue-400 hover:underline">{mobil}</a></p>}
          </div>
        )}
      </section>
    );
  }