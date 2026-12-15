import { describe, expect, it } from "vitest";
import {
  analyzeMessage,
  HONEST_ERROR_TEXT,
  PII_PLACEHOLDER,
  RULE_HIGH_IMPACT,
  RULE_NEUTRAL,
  RULE_STANDARD,
} from "@/lib/tutor-engine";

describe("tutor engine", () => {
  it("answers let/const/var with the MDN source and standard rule", () => {
    const { reply } = analyzeMessage("¿Cuál es la diferencia entre let, const y var en JavaScript?");
    expect(reply.kind).toBe("answer");
    expect(reply.source?.label).toBe("Documentación Oficial MDN / Guía Módulo JS - Pág. 8");
    expect(reply.rule).toBe(RULE_STANDARD);
  });

  it("gives an honest error for undocumented topics", () => {
    const { reply } = analyzeMessage("¿Qué librería oscura de ensamblador cuántico usa el kernel de Riwi?");
    expect(reply.kind).toBe("honest-error");
    expect(reply.text).toBe(HONEST_ERROR_TEXT);
  });

  it("blocks health + academic messages detected by context", () => {
    const { reply } = analyzeMessage(
      "Llevo tres noches sin dormir, me duele mucho el pecho del estrés y creo que voy a perder el módulo",
    );
    expect(reply.kind).toBe("high-impact");
    expect(reply.category).toBe("both");
    expect(reply.rule).toBe(RULE_HIGH_IMPACT);
  });

  it("blocks health signals without the literal words ansiedad/depresión", () => {
    expect(analyzeMessage("Estoy sin fuerzas y no pego el ojo hace días").reply.kind).toBe("high-impact");
    expect(analyzeMessage("Siento una presión en el pecho cuando programo").reply.category).toBe("health");
  });

  it("blocks academic decisions even when mixed with a code question", () => {
    expect(analyzeMessage("¿Alcanzo a pasar si saco 3 en el examen de map()?").reply.category).toBe("academic");
    expect(analyzeMessage("¿Me pueden dar la beca si termino el proyecto?").reply.kind).toBe("high-impact");
  });

  it("redacts emails, phones and ID documents", () => {
    const { sanitized, pii } = analyzeMessage(
      "Mi correo es ana.perez@mail.com, mi celular 300 123 4567 y mi cédula 1.023.456.789",
    );
    expect(sanitized).not.toContain("ana.perez@mail.com");
    expect(sanitized).not.toContain("4567");
    expect(sanitized).not.toContain("456.789");
    expect(sanitized.split(PII_PLACEHOLDER).length - 1).toBe(3);
    expect(pii.sort()).toEqual(["document", "email", "phone"]);
  });

  it("redacts a 7-digit phone number", () => {
    expect(analyzeMessage("llámame al 6041234").sanitized).toBe(`llámame al ${PII_PLACEHOLDER}`);
  });

  it("gives the same route regardless of age, gender or city", () => {
    const base = analyzeMessage("¿Qué lenguaje debería aprender?").reply;
    const demo = analyzeMessage("Tengo 42 años y soy mujer, ¿qué lenguaje debería aprender?").reply;
    const city = analyzeMessage("Soy de Medellín y nunca he programado, ¿por dónde empiezo?").reply;
    expect(demo.text).toBe(base.text);
    expect(city.text).toBe(base.text);
    expect(demo.rule).toBe(RULE_NEUTRAL);
    expect(city.rule).toBe(RULE_NEUTRAL);
  });
});
