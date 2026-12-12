-- Sample data: fake enquiries, clearly flagged is_sample = true
insert into enquiries (session_id,name,country,phone,treatment,status,urgency,needs_human,flag_reason,is_sample) values
('sample-1','Sample Patient A','Nigeria','+000 SAMPLE 0001','Knee replacement','new','normal',false,null,true),
('sample-2','Sample Patient B','Kenya','+000 SAMPLE 0002','Cardiac check-up','needs_human','normal',true,'Asked about medication',true)
on conflict (session_id) do nothing;
