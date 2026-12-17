-- Worthwise initial schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  currency text not null default 'PHP',
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values(new.id, coalesce(new.raw_user_meta_data ->> 'full_name',''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create table public.bank_accounts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 bank_name text not null, account_name text not null,
 account_type text not null default 'savings',
 account_number_last4 text,
 balance numeric(15,2) not null default 0 check(balance >= 0),
 annual_interest_rate numeric(7,4) not null default 0 check(annual_interest_rate >= 0),
 created_at timestamptz not null default now()
);
create table public.assets (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, category text not null,
 current_value numeric(15,2) not null default 0 check(current_value >= 0),
 created_at timestamptz not null default now()
);
create table public.loans_receivable (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 borrower_name text not null, borrower_contact text,
 principal numeric(15,2) not null check(principal > 0),
 annual_interest_rate numeric(7,4) not null default 0 check(annual_interest_rate >= 0),
 interest_type text not null default 'simple' check(interest_type in ('simple','none')),
 loan_date date not null default current_date, due_date date, notes text,
 status text not null default 'active' check(status in ('active','paid','cancelled')),
 created_at timestamptz not null default now(),
 unique(id,user_id)
);
create table public.loan_payments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 loan_id uuid not null,
 principal_paid numeric(15,2) not null default 0 check(principal_paid >= 0),
 interest_paid numeric(15,2) not null default 0 check(interest_paid >= 0),
 payment_date date not null default current_date, notes text,
 created_at timestamptz not null default now(),
 check(principal_paid + interest_paid > 0),
 foreign key(loan_id,user_id) references public.loans_receivable(id,user_id) on delete cascade
);
create table public.debts_payable (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 creditor_name text not null, description text,
 principal numeric(15,2) not null check(principal > 0),
 annual_interest_rate numeric(7,4) not null default 0 check(annual_interest_rate >= 0),
 debt_date date not null default current_date, due_date date,
 status text not null default 'active' check(status in ('active','paid','cancelled')),
 created_at timestamptz not null default now(),
 unique(id,user_id)
);
create table public.debt_payments (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 debt_id uuid not null,
 principal_paid numeric(15,2) not null default 0 check(principal_paid >= 0),
 interest_paid numeric(15,2) not null default 0 check(interest_paid >= 0),
 payment_date date not null default current_date, notes text,
 created_at timestamptz not null default now(),
 check(principal_paid + interest_paid > 0),
 foreign key(debt_id,user_id) references public.debts_payable(id,user_id) on delete cascade
);
create table public.interest_entries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 bank_account_id uuid not null,
 amount numeric(15,2) not null check(amount >= 0),
 tax_amount numeric(15,2) not null default 0 check(tax_amount >= 0),
 interest_date date not null, notes text,
 created_at timestamptz not null default now(),
 foreign key(bank_account_id,user_id) references public.bank_accounts(id,user_id) on delete cascade
);
create table public.transactions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 bank_account_id uuid,
 transaction_type text not null check(transaction_type in ('income','expense','deposit','withdrawal','loan_disbursement','loan_repayment','debt_payment','interest')),
 amount numeric(15,2) not null check(amount > 0),
 description text, transaction_date date not null default current_date,
 created_at timestamptz not null default now(),
 foreign key(bank_account_id,user_id) references public.bank_accounts(id,user_id) on delete set null
);

-- RLS enabled on every user-owned table.
do $$
declare t text;
begin
 foreach t in array array['profiles','bank_accounts','assets','loans_receivable','loan_payments','debts_payable','debt_payments','interest_entries','transactions']
 loop
   execute format('alter table public.%I enable row level security', t);
 end loop;
end $$;

create policy "profile owner access" on public.profiles for all to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy "bank owner access" on public.bank_accounts for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "asset owner access" on public.assets for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "loan owner access" on public.loans_receivable for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "loan payment owner access" on public.loan_payments for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "debt owner access" on public.debts_payable for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "debt payment owner access" on public.debt_payments for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "interest owner access" on public.interest_entries for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy "transaction owner access" on public.transactions for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

create index bank_accounts_user_idx on public.bank_accounts(user_id);
create index assets_user_idx on public.assets(user_id);
create index loans_user_idx on public.loans_receivable(user_id);
create index loan_payments_loan_idx on public.loan_payments(loan_id,user_id);
create index debts_user_idx on public.debts_payable(user_id);
create index debt_payments_debt_idx on public.debt_payments(debt_id,user_id);
create index transactions_user_date_idx on public.transactions(user_id,transaction_date desc);

-- Atomic payment functions. Composite FK guarantees payment belongs to the authenticated owner's loan/debt.
create or replace function public.record_loan_payment(
 p_loan_id uuid, p_principal_paid numeric, p_interest_paid numeric,
 p_payment_date date default current_date, p_notes text default null
) returns uuid language plpgsql security invoker set search_path = ''
as $$
declare new_id uuid; original_principal numeric; already_paid numeric; outstanding numeric;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_principal_paid < 0 or p_interest_paid < 0 or p_principal_paid + p_interest_paid <= 0 then raise exception 'Invalid payment amounts'; end if;
 select l.principal into original_principal
 from public.loans_receivable l
 where l.id=p_loan_id and l.user_id=auth.uid() and l.status='active'
 for update;
 if original_principal is null then raise exception 'Loan not found or inactive'; end if;
 select coalesce(sum(p.principal_paid),0) into already_paid
 from public.loan_payments p where p.loan_id=p_loan_id and p.user_id=auth.uid();
 outstanding := original_principal - already_paid;
 if p_principal_paid > outstanding then raise exception 'Principal payment exceeds remaining principal'; end if;
 insert into public.loan_payments(user_id,loan_id,principal_paid,interest_paid,payment_date,notes)
 values(auth.uid(),p_loan_id,p_principal_paid,p_interest_paid,p_payment_date,p_notes)
 returning id into new_id;
 insert into public.transactions(user_id,transaction_type,amount,description,transaction_date)
 values(auth.uid(),'loan_repayment',p_principal_paid+p_interest_paid,'Loan repayment',p_payment_date);
 if p_principal_paid = outstanding then
   update public.loans_receivable set status='paid' where id=p_loan_id and user_id=auth.uid();
 end if;
 return new_id;
end $$;

create or replace function public.record_debt_payment(
 p_debt_id uuid, p_principal_paid numeric, p_interest_paid numeric,
 p_payment_date date default current_date, p_notes text default null
) returns uuid language plpgsql security invoker set search_path = ''
as $$
declare new_id uuid; original_principal numeric; already_paid numeric; outstanding numeric;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_principal_paid < 0 or p_interest_paid < 0 or p_principal_paid + p_interest_paid <= 0 then raise exception 'Invalid payment amounts'; end if;
 select d.principal into original_principal
 from public.debts_payable d
 where d.id=p_debt_id and d.user_id=auth.uid() and d.status='active'
 for update;
 if original_principal is null then raise exception 'Debt not found or inactive'; end if;
 select coalesce(sum(p.principal_paid),0) into already_paid
 from public.debt_payments p where p.debt_id=p_debt_id and p.user_id=auth.uid();
 outstanding := original_principal - already_paid;
 if p_principal_paid > outstanding then raise exception 'Principal payment exceeds remaining principal'; end if;
 insert into public.debt_payments(user_id,debt_id,principal_paid,interest_paid,payment_date,notes)
 values(auth.uid(),p_debt_id,p_principal_paid,p_interest_paid,p_payment_date,p_notes)
 returning id into new_id;
 insert into public.transactions(user_id,transaction_type,amount,description,transaction_date)
 values(auth.uid(),'debt_payment',p_principal_paid+p_interest_paid,'Debt repayment',p_payment_date);
 if p_principal_paid = outstanding then
   update public.debts_payable set status='paid' where id=p_debt_id and user_id=auth.uid();
 end if;
 return new_id;
end $$;

revoke all on function public.record_loan_payment(uuid,numeric,numeric,date,text) from public;
revoke all on function public.record_debt_payment(uuid,numeric,numeric,date,text) from public;
grant execute on function public.record_loan_payment(uuid,numeric,numeric,date,text) to authenticated;
grant execute on function public.record_debt_payment(uuid,numeric,numeric,date,text) to authenticated;
