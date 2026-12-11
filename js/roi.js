const FACTORES = { conservador: 0.6, realista: 1, optimista: 1.4 };
const num = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);

export function calcularRoi(input = {}) {
  const tecnicos = num(input.tecnicos);
  const tareasPorTecnicoDia = num(input.tareasPorTecnicoDia);
  const diasMes = num(input.diasMes);
  const minAdminPorTarea = num(input.minAdminPorTarea);
  const minRetrabajoPorTarea = num(input.minRetrabajoPorTarea);
  const pctRetrabajo = Math.min(100, num(input.pctRetrabajo));
  const costoHora = num(input.costoHora);

  const tareasMes = tecnicos * tareasPorTecnicoDia * diasMes;

  const escenario = (factor) => {
    const horasAdminMes = (tareasMes * minAdminPorTarea / 60) * factor;
    const ahorroAdminMes = horasAdminMes * costoHora;
    const horasRetrabajoMes = (tareasMes * (pctRetrabajo / 100) * minRetrabajoPorTarea / 60) * factor;
    const ahorroRetrabajoMes = horasRetrabajoMes * costoHora;
    const totalMes = ahorroAdminMes + ahorroRetrabajoMes;
    return { horasAdminMes, ahorroAdminMes, horasRetrabajoMes, ahorroRetrabajoMes, totalMes, totalAnio: totalMes * 12 };
  };

  const realista = escenario(FACTORES.realista);
  return {
    tareasMes,
    ...realista,
    conservador: escenario(FACTORES.conservador),
    optimista: escenario(FACTORES.optimista),
  };
}
