import { useState, useEffect } from 'react';
import { supabase, Database } from '../lib/supabase';
import { 
  Client, Project, TeamMember, Transaction, Package, AddOn, 
  Lead, ClientFeedback, Contract, SocialMediaPost, PromoCode, 
  Asset, SOP, TeamProjectPayment, TeamPaymentRecord, 
  RewardLedgerEntry, FinancialPocket, Card, User
} from '../types';

// Type conversion helpers
const convertDbClient = (dbClient: Database['public']['Tables']['clients']['Row']): Client => ({
  id: dbClient.id,
  name: dbClient.name,
  email: dbClient.email,
  phone: dbClient.phone,
  whatsapp: dbClient.whatsapp || undefined,
  instagram: dbClient.instagram || undefined,
  since: dbClient.since,
  status: dbClient.status as any,
  clientType: dbClient.client_type as any,
  lastContact: dbClient.last_contact,
  portalAccessId: dbClient.portal_access_id,
});

const convertDbProject = (dbProject: Database['public']['Tables']['projects']['Row']): Project => ({
  id: dbProject.id,
  projectName: dbProject.project_name,
  clientName: '', // Will be populated by join
  clientId: dbProject.client_id,
  projectType: dbProject.project_type,
  packageName: '', // Will be populated by join
  packageId: dbProject.package_id || '',
  addOns: dbProject.add_ons || [],
  date: dbProject.date,
  deadlineDate: dbProject.deadline_date || undefined,
  location: dbProject.location,
  progress: dbProject.progress,
  status: dbProject.status,
  activeSubStatuses: dbProject.active_sub_statuses || [],
  totalCost: dbProject.total_cost,
  amountPaid: dbProject.amount_paid,
  paymentStatus: dbProject.payment_status as any,
  team: dbProject.team || [],
  notes: dbProject.notes || undefined,
  accommodation: dbProject.accommodation || undefined,
  driveLink: dbProject.drive_link || undefined,
  clientDriveLink: dbProject.client_drive_link || undefined,
  finalDriveLink: dbProject.final_drive_link || undefined,
  startTime: dbProject.start_time || undefined,
  endTime: dbProject.end_time || undefined,
  image: dbProject.image || undefined,
  revisions: dbProject.revisions || [],
  promoCodeId: dbProject.promo_code_id || undefined,
  discountAmount: dbProject.discount_amount || undefined,
  shippingDetails: dbProject.shipping_details || undefined,
  dpProofUrl: dbProject.dp_proof_url || undefined,
  printingDetails: dbProject.printing_details || [],
  printingCost: dbProject.printing_cost || undefined,
  transportCost: dbProject.transport_cost || undefined,
  isEditingConfirmedByClient: dbProject.is_editing_confirmed_by_client,
  isPrintingConfirmedByClient: dbProject.is_printing_confirmed_by_client,
  isDeliveryConfirmedByClient: dbProject.is_delivery_confirmed_by_client,
  confirmedSubStatuses: dbProject.confirmed_sub_statuses || [],
  clientSubStatusNotes: dbProject.client_sub_status_notes || {},
  subStatusConfirmationSentAt: dbProject.sub_status_confirmation_sent_at || {},
  completedDigitalItems: dbProject.completed_digital_items || [],
  invoiceSignature: dbProject.invoice_signature || undefined,
  customSubStatuses: dbProject.custom_sub_statuses || [],
});

export const useSupabaseData = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for all data
  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [clientFeedback, setClientFeedback] = useState<ClientFeedback[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [socialMediaPosts, setSocialMediaPosts] = useState<SocialMediaPost[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [sops, setSops] = useState<SOP[]>([]);
  const [teamProjectPayments, setTeamProjectPayments] = useState<TeamProjectPayment[]>([]);
  const [teamPaymentRecords, setTeamPaymentRecords] = useState<TeamPaymentRecord[]>([]);
  const [rewardLedgerEntries, setRewardLedgerEntries] = useState<RewardLedgerEntry[]>([]);
  const [pockets, setPockets] = useState<FinancialPocket[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [
        clientsResult,
        projectsResult,
        teamMembersResult,
        transactionsResult,
        packagesResult,
        addOnsResult,
        leadsResult,
        feedbackResult,
        contractsResult,
        socialPostsResult,
        promoCodesResult,
        assetsResult,
        sopsResult,
        teamPaymentsResult,
        paymentRecordsResult,
        rewardEntriesResult,
        pocketsResult,
        cardsResult,
        usersResult,
      ] = await Promise.all([
        supabase.from('clients').select('*').order('created_at', { ascending: false }),
        supabase.from('projects').select(`
          *,
          clients:client_id (name),
          packages:package_id (name)
        `).order('date', { ascending: false }),
        supabase.from('team_members').select('*').order('name'),
        supabase.from('transactions').select('*').order('date', { ascending: false }),
        supabase.from('packages').select('*').order('name'),
        supabase.from('add_ons').select('*').order('name'),
        supabase.from('leads').select('*').order('date', { ascending: false }),
        supabase.from('client_feedback').select('*').order('date', { ascending: false }),
        supabase.from('contracts').select('*').order('created_at', { ascending: false }),
        supabase.from('social_media_posts').select('*').order('scheduled_date', { ascending: false }),
        supabase.from('promo_codes').select('*').order('created_at', { ascending: false }),
        supabase.from('assets').select('*').order('name'),
        supabase.from('sops').select('*').order('title'),
        supabase.from('team_project_payments').select('*').order('date', { ascending: false }),
        supabase.from('team_payment_records').select('*').order('date', { ascending: false }),
        supabase.from('reward_ledger_entries').select('*').order('date', { ascending: false }),
        supabase.from('financial_pockets').select('*').order('name'),
        supabase.from('cards').select('*').order('bank_name'),
        supabase.from('users').select('*').order('full_name'),
      ]);

      // Check for errors
      const results = [
        clientsResult, projectsResult, teamMembersResult, transactionsResult,
        packagesResult, addOnsResult, leadsResult, feedbackResult,
        contractsResult, socialPostsResult, promoCodesResult, assetsResult,
        sopsResult, teamPaymentsResult, paymentRecordsResult, rewardEntriesResult,
        pocketsResult, cardsResult, usersResult
      ];

      const firstError = results.find(result => result.error);
      if (firstError?.error) {
        throw new Error(firstError.error.message);
      }

      // Convert and set data
      setClients((clientsResult.data || []).map(convertDbClient));
      
      setProjects((projectsResult.data || []).map(dbProject => ({
        ...convertDbProject(dbProject),
        clientName: (dbProject as any).clients?.name || 'Unknown Client',
        packageName: (dbProject as any).packages?.name || 'Unknown Package',
      })));

      setTeamMembers((teamMembersResult.data || []).map(tm => ({
        id: tm.id,
        name: tm.name,
        role: tm.role,
        email: tm.email,
        phone: tm.phone,
        standardFee: tm.standard_fee,
        noRek: tm.no_rek || undefined,
        rewardBalance: tm.reward_balance,
        rating: tm.rating,
        performanceNotes: tm.performance_notes || [],
        portalAccessId: tm.portal_access_id,
      })));

      setTransactions((transactionsResult.data || []).map(t => ({
        id: t.id,
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type as any,
        projectId: t.project_id || undefined,
        category: t.category,
        method: t.method as any,
        pocketId: t.pocket_id || undefined,
        cardId: t.card_id || undefined,
        printingItemId: t.printing_item_id || undefined,
        vendorSignature: t.vendor_signature || undefined,
      })));

      setPackages((packagesResult.data || []).map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        physicalItems: p.physical_items || [],
        digitalItems: p.digital_items || [],
        processingTime: p.processing_time,
        photographers: p.photographers || undefined,
        videographers: p.videographers || undefined,
      })));

      setAddOns((addOnsResult.data || []).map(a => ({
        id: a.id,
        name: a.name,
        price: a.price,
      })));

      setLeads((leadsResult.data || []).map(l => ({
        id: l.id,
        name: l.name,
        whatsapp: l.whatsapp || undefined,
        contactChannel: l.contact_channel as any,
        location: l.location,
        status: l.status as any,
        date: l.date,
        notes: l.notes || undefined,
      })));

      setClientFeedback((feedbackResult.data || []).map(f => ({
        id: f.id,
        clientName: f.client_name,
        rating: f.rating,
        satisfaction: f.satisfaction as any,
        feedback: f.feedback,
        date: f.date,
      })));

      // Set other data arrays (simplified for brevity)
      setContracts(contractsResult.data || []);
      setSocialMediaPosts(socialPostsResult.data || []);
      setPromoCodes(promoCodesResult.data || []);
      setAssets(assetsResult.data || []);
      setSops(sopsResult.data || []);
      setTeamProjectPayments(teamPaymentsResult.data || []);
      setTeamPaymentRecords(paymentRecordsResult.data || []);
      setRewardLedgerEntries(rewardEntriesResult.data || []);
      setPockets(pocketsResult.data || []);
      setCards(cardsResult.data || []);
      setUsers(usersResult.data || []);

    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  return {
    loading,
    error,
    refetch: fetchAllData,
    // Data
    clients, setClients,
    projects, setProjects,
    teamMembers, setTeamMembers,
    transactions, setTransactions,
    packages, setPackages,
    addOns, setAddOns,
    leads, setLeads,
    clientFeedback, setClientFeedback,
    contracts, setContracts,
    socialMediaPosts, setSocialMediaPosts,
    promoCodes, setPromoCodes,
    assets, setAssets,
    sops, setSops,
    teamProjectPayments, setTeamProjectPayments,
    teamPaymentRecords, setTeamPaymentRecords,
    rewardLedgerEntries, setRewardLedgerEntries,
    pockets, setPockets,
    cards, setCards,
    users, setUsers,
  };
};