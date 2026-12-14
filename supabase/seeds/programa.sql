insert into public.programa (user_id, treino, ordem, exercicio, series, reps_min, reps_max, observacao)
select u.id, v.*
from auth.users u,
(values
  ('A', 1, 'Supino reto (barra ou halteres)', 3, 6, 10, 'Pare 1–2 reps antes da falha'),
  ('A', 2, 'Remada sentada no cabo', 3, 8, 12, 'Alterne com o supino inclinado'),
  ('A', 3, 'Supino inclinado com halteres', 3, 8, 12, 'Pare 1–2 reps antes da falha'),
  ('A', 4, 'Desenvolvimento com halteres', 2, 8, 12, null),
  ('A', 5, 'Elevação lateral', 3, 12, 20, 'Última série à falha'),
  ('A', 6, 'Tríceps na polia (corda)', 3, 10, 15, 'Última série à falha'),
  ('A', 7, 'Tríceps acima da cabeça no cabo', 2, 10, 15, null),
  ('B', 1, 'Leg press', 3, 8, 12, 'Pare 2–3 reps antes da falha'),
  ('B', 2, 'Elevação pélvica (hip thrust) na máquina', 3, 8, 12, null),
  ('B', 3, 'Mesa flexora', 3, 10, 15, null),
  ('B', 4, 'Panturrilha em pé ou no leg press', 3, 10, 15, 'Pausa de 1 s embaixo'),
  ('B', 5, 'Abdominal na polia (crunch)', 3, 10, 15, 'Progrida a carga'),
  ('B', 6, 'Elevação de pernas na barra', 3, 8, 15, null),
  ('B', 7, 'Prancha lateral', 2, 30, 45, 'Segundos, por lado'),
  ('C', 1, 'Puxada frontal ou barra fixa', 3, 6, 10, 'Pare 1–2 reps antes da falha'),
  ('C', 2, 'Remada unilateral com halter', 3, 8, 12, null),
  ('C', 3, 'Supino máquina ou flexão', 3, 8, 12, 'Segunda dose de peito'),
  ('C', 4, 'Crucifixo inverso ou face pull', 3, 12, 20, null),
  ('C', 5, 'Elevação lateral', 2, 12, 20, null),
  ('C', 6, 'Rosca direta', 3, 8, 12, 'Última série à falha'),
  ('C', 7, 'Rosca martelo', 2, 10, 15, null)
) as v(treino, ordem, exercicio, series, reps_min, reps_max, observacao)
where u.email = 'SEU-EMAIL';
