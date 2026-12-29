-- Store calculated solar power separately so history queries can return it directly.
ALTER TABLE measurements ADD COLUMN power_mw REAL;
