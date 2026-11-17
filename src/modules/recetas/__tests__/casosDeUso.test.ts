import { ActualizarReceta } from "../application/usecases/ActualizarReceta";
import { CrearReceta } from "../application/usecases/CrearReceta";
import { EliminarReceta } from "../application/usecases/EliminarReceta";
import { ObtenerRecetaPorId } from "../application/usecases/ObtenerRecetaPorId";
import { ObtenerRecetas } from "../application/usecases/ObtenerRecetas";
import type { Receta } from "../domain/entities/Receta";
import type { RecetaRepository } from "../domain/ports/RecetaRepository";

class RepositorioEnMemoria implements RecetaRepository {
  recetas: Receta[] = [];

  async guardar(receta: Receta) {
    this.recetas.push(receta);
  }

  async obtenerTodos() {
    return this.recetas;
  }

  async obtenerPorId(id: string) {
    return this.recetas.find((r) => r.id === id) ?? null;
  }

  async actualizar(receta: Receta) {
    this.recetas = this.recetas.map((r) => (r.id === receta.id ? receta : r));
  }

  async eliminar(id: string) {
    this.recetas = this.recetas.filter((r) => r.id !== id);
  }
}

const datosValidos = {
  nombre: "Locro de Papa",
  ingredientes: "Papas chola, queso fresco, aguacate, leche y cebolla.",
  categoria: "Sopa",
  tiempo: "45 minutos",
};

describe("CrearReceta", () => {
  it("guarda una receta válida y le asigna un id", async () => {
    const repo = new RepositorioEnMemoria();
    const resultado = await new CrearReceta(repo).ejecutar(datosValidos);

    expect(resultado.ok).toBe(true);
    expect(repo.recetas).toHaveLength(1);
    expect(repo.recetas[0].id).not.toBe("");
    expect(repo.recetas[0].nombre).toBe("Locro de Papa");
  });

  it("no guarda si hay campos inválidos y devuelve los errores", async () => {
    const repo = new RepositorioEnMemoria();
    const resultado = await new CrearReceta(repo).ejecutar({
      ...datosValidos,
      nombre: "ab",
      categoria: "",
    });

    expect(resultado.ok).toBe(false);
    if (!resultado.ok) {
      expect(Object.keys(resultado.errores).sort()).toEqual(["categoria", "nombre"]);
    }
    expect(repo.recetas).toHaveLength(0);
  });

  it("elimina espacios sobrantes antes de guardar", async () => {
    const repo = new RepositorioEnMemoria();
    await new CrearReceta(repo).ejecutar({ ...datosValidos, nombre: "  Encebollado  " });
    expect(repo.recetas[0].nombre).toBe("Encebollado");
  });
});

describe("ObtenerRecetas", () => {
  it("devuelve las recetas en orden alfabético", async () => {
    const repo = new RepositorioEnMemoria();
    const crear = new CrearReceta(repo);
    await crear.ejecutar({ ...datosValidos, nombre: "Seco de Pollo" });
    await crear.ejecutar({ ...datosValidos, nombre: "Ceviche de Camarón" });

    const recetas = await new ObtenerRecetas(repo).ejecutar();
    expect(recetas.map((r) => r.nombre)).toEqual([
      "Ceviche de Camarón",
      "Seco de Pollo",
    ]);
  });

  it("devuelve una lista vacía si no hay recetas", async () => {
    expect(await new ObtenerRecetas(new RepositorioEnMemoria()).ejecutar()).toEqual([]);
  });
});

describe("ObtenerRecetaPorId", () => {
  it("devuelve la receta si existe y null si no existe", async () => {
    const repo = new RepositorioEnMemoria();
    const creado = await new CrearReceta(repo).ejecutar(datosValidos);
    if (!creado.ok) throw new Error("No se pudo crear");

    const caso = new ObtenerRecetaPorId(repo);
    expect((await caso.ejecutar(creado.receta.id))?.nombre).toBe("Locro de Papa");
    expect(await caso.ejecutar("no-existe")).toBeNull();
  });
});

describe("ActualizarReceta", () => {
  it("cambia los datos de la receta y conserva su id", async () => {
    const repo = new RepositorioEnMemoria();
    const creado = await new CrearReceta(repo).ejecutar(datosValidos);
    if (!creado.ok) throw new Error("No se pudo crear");

    const resultado = await new ActualizarReceta(repo).ejecutar(creado.receta.id, {
      ...datosValidos,
      nombre: "Locro de Papa con Cuero",
    });

    expect(resultado.ok).toBe(true);
    expect(repo.recetas).toHaveLength(1);
    expect(repo.recetas[0].id).toBe(creado.receta.id);
    expect(repo.recetas[0].nombre).toBe("Locro de Papa con Cuero");
  });

  it("no actualiza si los datos son inválidos", async () => {
    const repo = new RepositorioEnMemoria();
    const creado = await new CrearReceta(repo).ejecutar(datosValidos);
    if (!creado.ok) throw new Error("No se pudo crear");

    const resultado = await new ActualizarReceta(repo).ejecutar(creado.receta.id, {
      ...datosValidos,
      tiempo: "",
    });

    expect(resultado.ok).toBe(false);
    expect(repo.recetas[0].tiempo).toBe("45 minutos");
  });
});

describe("EliminarReceta", () => {
  it("elimina solo la receta indicada", async () => {
    const repo = new RepositorioEnMemoria();
    const crear = new CrearReceta(repo);
    const a = await crear.ejecutar({ ...datosValidos, nombre: "Fanesca" });
    await crear.ejecutar({ ...datosValidos, nombre: "Hornado" });

    if (!a.ok) throw new Error("No se pudo crear");
    await new EliminarReceta(repo).ejecutar(a.receta.id);

    expect(repo.recetas.map((r) => r.nombre)).toEqual(["Hornado"]);
  });
});
