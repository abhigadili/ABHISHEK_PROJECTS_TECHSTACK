import { DataTypes as T } from "sequelize";
export { T };
export const S = (n = 255) => T.STRING(n);
export const dec = (p = 12, s = 2) => ({
  type: T.DECIMAL(p, s),
  allowNull: false,
  defaultValue: 0,
});
export const money = dec;
export const req = (type, extra = {}) => ({ type, allowNull: false, ...extra });
export const opt = (type, extra = {}) => ({ type, allowNull: true, ...extra });
export const bool = (d = true) => ({
  type: T.BOOLEAN,
  allowNull: false,
  defaultValue: d,
});
export const json = (d = null) => ({
  type: T.JSON,
  allowNull: true,
  ...(d !== null ? { defaultValue: d } : {}),
});
/** Registers a model on a sequelize instance with sensible table defaults (timestamps on, snake_case columns). */
export const define = (sequelize, name, table, attrs, options = {}) =>
  sequelize.define(name, attrs, {
    tableName: table,
    timestamps: true,
    ...options,
  });
