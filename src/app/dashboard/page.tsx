export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Bienvenido</h1>

      <p className="text-gray-700">
        Esta es la sección principal donde se mostrará la información.  
        Puedes reemplazar este contenido con lo que necesites.
      </p>

      <div className="p-4 bg-white rounded shadow">
        <h2 className="text-xl font-semibold mb-2">Ejemplo de tarjeta</h2>
        <p className="text-gray-600">
          Aquí puedes poner componentes, tablas, gráficos o cualquier otro contenido.
        </p>
      </div>
    </div>
  );
}
