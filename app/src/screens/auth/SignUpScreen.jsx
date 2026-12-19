import { useState, useRef, useEffect } from 'react'
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Linking } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { User, Mail, Lock, GraduationCap, BookOpen, Briefcase, MapPin, Calendar, Eye, EyeOff, AlertCircle, ChevronLeft, Check, Users } from 'lucide-react-native'
import { useAuth } from '../../context/AuthContext'
import { spacing } from '../../constants/theme'
import { useTheme } from '../../context/ThemeContext'
import UBPLogo from '../../components/ui/UBPLogo'
import { searchInstitutions } from '../../data/institutions'
import { searchTrades, searchProviders } from '../../data/apprenticeships'
import { INTERESTS, MAX_INTERESTS } from '../../data/interests'
import { normalizeInterestLabel } from '../../hooks/useInterests'
import { STATUS_OPTIONS, VISIBILITY_OPTIONS } from '../../constants/directory'
import { WEBSITE_LINKS } from '../../constants/site'
import { TERMS_VERSION, PRIVACY_VERSION, MIN_SIGNUP_AGE } from '../../constants/legal'
import { USER_TYPES, mapSituationToUserType } from '../../constants/userTypes'
import { isAtLeastAge } from '../../utils/age'
import { useSafeGoBack } from '../../hooks/useSafeGoBack'
import { SITUATIONS, SITUATION_GROUPS } from '../../components/auth/signupData'
import { StepDots, Field } from '../../components/auth/signupParts'
import { signupStyles } from '../../components/auth/signupStyles'

export default function SignUpScreen({ navigation }) {
  const { colors } = useTheme()
  const styles = signupStyles(colors)
  const insets = useSafeAreaInsets()
  const { signUp } = useAuth()
  const scrollRef = useRef(null)
  const safeGoBack = useSafeGoBack(navigation, 'Welcome')

  // Step: 1 = basics, 2 = situation, 3 = details
  const [step, setStep] = useState(1)

  // Step 1
  const [name, setName]                   = useState('')
  const [email, setEmail]                 = useState('')
  const [password, setPassword]           = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw]               = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)
  // Optional "share with friends" code (see ProfileScreen's Invite Friends
  // card and the 20261015120000_referral_tracking migration). The app has
  // no deep-link capture for this today — unlike the website's ?ref=
  // query param, there's no universal-links setup to catch an install from
  // a link — so this is a plain, manually-typed optional field. Attribution
  // only: a code here never changes price, access, or anything billing.
  const [referralCode, setReferralCode]   = useState('')

  // Date of birth — three plain numeric fields rather than a native wheel
  // picker, matching how this app already collects a date elsewhere (a
  // typed value, validated client-side; see AddGoalSheet's deadline field
  // and SUSIEstimator) rather than introducing a new date-picker dependency
  // for the one screen that needs it.
  const [dobDay, setDobDay]     = useState('')
  const [dobMonth, setDobMonth] = useState('')
  const [dobYear, setDobYear]   = useState('')

  // Step 2
  const [situation, setSituation] = useState('')

  // Step 3, account type — the general Student/Apprentice/Gap Year/Worker
  // concept (see constants/userTypes.js), pre-filled from the situation
  // just chosen and editable in case the default doesn't fit.
  const [userType, setUserType]               = useState(() => mapSituationToUserType(''))
  const [userTypeTouched, setUserTypeTouched] = useState(false)

  // Step 3, institution (in_college)
  const [institutionQuery, setInstitutionQuery]     = useState('')
  const [selectedInstitution, setSelectedInstitution] = useState(null)
  const [showInstList, setShowInstList]             = useState(false)

  // Step 3, PLC (reuses institutionQuery / selectedInstitution / showInstList from in_college)

  // Step 3, apprenticeship
  const [tradeQuery, setTradeQuery]           = useState('')
  const [selectedTrade, setSelectedTrade]     = useState(null)
  const [showTradeList, setShowTradeList]     = useState(false)
  const [providerQuery, setProviderQuery]     = useState('')
  const [selectedProvider, setSelectedProvider] = useState(null)
  const [showProviderList, setShowProviderList] = useState(false)

  // Step 3, shared
  const [course, setCourse]         = useState('')
  const [yearOfStudy, setYearOfStudy] = useState('')

  // Step 3, interests and availability (all situations)
  const [selectedInterests, setSelectedInterests] = useState(new Set())
  // Custom, self-typed interests — kept separate from the predefined Set
  // above (which stores ids) since a custom interest has no id, but both
  // land in the same flat label array written to profiles.interests. See
  // hooks/useInterests.js, the same shared system Course Connect and the
  // Directory's tag filters (Task #12) read from — this picker is just the
  // sign-up-time entry point into it, not a separate concept.
  const [customInterests, setCustomInterests]     = useState([])
  const [customInterestText, setCustomInterestText] = useState('')
  const [selectedStatuses, setSelectedStatuses]   = useState(new Set())

  // Directory visibility — the public/private toggle (profiles.discoverable).
  // Defaults to public: the founder asked for "the same pattern as other
  // social media", and mainstream social apps default new accounts to
  // public. Flagged here, not silently assumed: for a student audience this
  // is a real safety tradeoff, not a cosmetic default — see this screen's
  // own visibility step copy, which states plainly what public means and
  // that it can be changed later in Profile settings.
  const [discoverable, setDiscoverable] = useState(true)

  // Meta
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  // Scroll to top on step change
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false })
  }, [step])

  // Keep the account-type default in step with the chosen situation until
  // the person explicitly picks one themselves.
  useEffect(() => {
    if (!userTypeTouched) setUserType(mapSituationToUserType(situation))
  }, [situation, userTypeTouched])

  // ── Validation ──────────────────────────────────────────────────────────────

  // Turns the three typed day/month/year fields into a real Date, or null if
  // what's there doesn't form a valid calendar date (including a rollover
  // like "31 February" — the Date constructor would otherwise silently
  // advance that into March).
  function parseDob() {
    const day   = parseInt(dobDay, 10)
    const month = parseInt(dobMonth, 10)
    const year  = parseInt(dobYear, 10)
    if (!day || !month || !year || dobYear.length !== 4) return null
    const date = new Date(year, month - 1, day)
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
    return date
  }

  function validateStep1() {
    if (!name.trim())                          return 'Full name is required.'
    if (!email)                                return 'Email address is required.'
    if (!/\S+@\S+\.\S+/.test(email))           return 'Enter a valid email address.'
    if (!password)                             return 'Password is required.'
    if (password.length < 8)                   return 'Password must be at least 8 characters.'
    if (password !== confirmPassword)          return 'Passwords do not match.'
    if (!dobDay.trim() || !dobMonth.trim() || !dobYear.trim())
                                                return 'Date of birth is required.'
    const dob = parseDob()
    if (!dob || dob > new Date())              return 'Enter a valid date of birth.'
    if (!isAtLeastAge(dob, MIN_SIGNUP_AGE))
      return `UniBlueprint is for people aged ${MIN_SIGNUP_AGE} and over. We would love to have you back once you turn ${MIN_SIGNUP_AGE}.`
    if (!agreedToTerms)                        return 'Please agree to the Terms of Service and Privacy Policy to continue.'
    return null
  }

  // "YYYY-MM-DD" — same plain ISO format CoachBookingScreen's isoDate()
  // builds from a Date, used here so date_of_birth lands on the profile in
  // the format Postgres's `date` type and the handle_new_user() cast expect.
  function isoDob(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  function goBack() {
    setError('')
    if (step === 2) { setStep(1); return }
    if (step === 3) { setStep(2); return }
    safeGoBack()
  }

  function handleStep1Continue() {
    const err = validateStep1()
    if (err) { setError(err); return }
    setError('')
    setStep(2)
  }

  function handleStep2Continue() {
    if (!situation) { setError('Please select your current situation.'); return }
    setError('')
    setStep(3)  // everyone gets step 3 (interests + availability)
  }

  function toggleInterest(id) {
    setSelectedInterests(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else if (next.size + customInterests.length < MAX_INTERESTS) next.add(id)
      return next
    })
  }

  function addCustomInterest() {
    const clean = normalizeInterestLabel(customInterestText)
    if (!clean) return
    const existingLabels = [...selectedInterests].map(id => INTERESTS.find(i => i.id === id)?.label).filter(Boolean)
    const already = [...existingLabels, ...customInterests].some(l => l.toLowerCase() === clean.toLowerCase())
    if (already) { setCustomInterestText(''); return }
    if (selectedInterests.size + customInterests.length >= MAX_INTERESTS) return
    setCustomInterests(prev => [...prev, clean])
    setCustomInterestText('')
  }

  function removeCustomInterest(label) {
    setCustomInterests(prev => prev.filter(l => l !== label))
  }

  function toggleStatus(key) {
    setSelectedStatuses(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function doSignUp() {
    setLoading(true)
    setError('')
    try {
      const dob = parseDob()
      const metadata = { full_name: name.trim(), situation, date_of_birth: dob ? isoDob(dob) : null }
      if (referralCode.trim()) metadata.referred_by_code = referralCode.trim()

      if (situation === 'in_college' && selectedInstitution) {
        metadata.institution       = selectedInstitution.name
        metadata.institution_short = selectedInstitution.short
        metadata.university        = selectedInstitution.name  // backward compat
        if (course.trim())       metadata.course        = course.trim()
        if (yearOfStudy.trim())  metadata.year_of_study = yearOfStudy.trim()
      } else if (situation === 'plc') {
        if (selectedInstitution) {
          metadata.institution       = selectedInstitution.name
          metadata.institution_short = selectedInstitution.short
        } else if (institutionQuery.trim()) {
          metadata.institution       = institutionQuery.trim()
          metadata.institution_short = null
        }
        if (course.trim())       metadata.course        = course.trim()
        if (yearOfStudy.trim())  metadata.year_of_study = yearOfStudy.trim()
      } else if (situation === 'apprenticeship') {
        if (selectedTrade) {
          metadata.trade          = selectedTrade.name
          metadata.trade_category = selectedTrade.category
        } else if (tradeQuery.trim()) {
          metadata.trade = tradeQuery.trim()
        }
        if (selectedProvider) {
          metadata.training_provider = selectedProvider.name
        } else if (providerQuery.trim()) {
          metadata.training_provider = providerQuery.trim()
        }
      }

      // Interests and availability, collected in step 3 for all situations.
      // Predefined picks (by id) and self-typed custom ones combine into one
      // flat label array — same shape profiles.interests stores, see
      // hooks/useInterests.js.
      const interestLabels = [
        ...[...selectedInterests].map(id => INTERESTS.find(i => i.id === id)?.label).filter(Boolean),
        ...customInterests,
      ]
      if (interestLabels.length)   metadata.interests = interestLabels
      if (selectedStatuses.size)   metadata.statuses  = [...selectedStatuses]

      // Everything below is saved by the handle_new_user database trigger
      // from this metadata (profile fields and the versioned terms and
      // privacy consent record). There is no session yet when email
      // confirmation is on, so the app cannot write these itself.
      metadata.user_type       = userType
      metadata.discoverable    = discoverable
      metadata.terms_version   = TERMS_VERSION
      metadata.privacy_version = PRIVACY_VERSION

      await signUp(email.trim(), password, metadata)

      navigation.navigate('VerifyEmail', { email: email.trim() })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── Institution search ──────────────────────────────────────────────────────

  const instResults     = institutionQuery.trim()
    ? searchInstitutions(institutionQuery).slice(0, 8)
    : []

  const tradeResults    = tradeQuery.trim()
    ? searchTrades(tradeQuery).slice(0, 8)
    : []

  const providerResults = providerQuery.trim()
    ? searchProviders(providerQuery).slice(0, 8)
    : []

  function selectInstitution(inst) {
    setSelectedInstitution(inst)
    setInstitutionQuery(inst.name)
    setShowInstList(false)
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 48 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity
            onPress={goBack}
            style={styles.backBtn}
            activeOpacity={0.7}
            hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerLogo}>
            <UBPLogo height={30} color={colors.textPrimary} />
          </View>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.body}>
          <StepDots current={step} total={3} />

          {!!error && (
            <View style={styles.errorBanner}>
              <AlertCircle size={15} color="#B91C1C" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* ── Step 1: Basics ─────────────────────────────────────────────── */}
          {step === 1 && (
            <>
              <Text style={styles.stepLabel}>Step 2 of 11</Text>
              <Text style={styles.title}>Create your account.</Text>
              <Text style={styles.sub}>Free to join. No credit card required.</Text>

              <Field label="Full Name" icon={User}>
                <TextInput
                  accessibilityLabel="Your name"
                  style={styles.input}
                  placeholder="Your name"
                  placeholderTextColor={colors.light}
                  value={name}
                  onChangeText={setName}
                  autoComplete="name"
                />
              </Field>

              <Field label="Email Address" icon={Mail}>
                <TextInput
                  accessibilityLabel="Email address"
                  style={styles.input}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.light}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </Field>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrap}>
                  <Lock size={16} color={colors.muted} style={{ marginRight: 10 }} />
                  <TextInput
                    accessibilityLabel="Password"
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Min. 8 characters"
                    placeholderTextColor={colors.light}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPw}
                    autoComplete="new-password"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPw(v => !v)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={showPw ? 'Hide password' : 'Show password'}
                    accessibilityState={{ selected: showPw }}
                  >
                    {showPw ? <EyeOff size={16} color={colors.muted} /> : <Eye size={16} color={colors.muted} />}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Confirm Password</Text>
                <View style={styles.inputWrap}>
                  <Lock size={16} color={colors.muted} style={{ marginRight: 10 }} />
                  <TextInput
                    accessibilityLabel="Confirm password"
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Re-enter your password"
                    placeholderTextColor={colors.light}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPw}
                    autoComplete="new-password"
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPw(v => !v)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={showConfirmPw ? 'Hide password' : 'Show password'}
                    accessibilityState={{ selected: showConfirmPw }}
                  >
                    {showConfirmPw ? <EyeOff size={16} color={colors.muted} /> : <Eye size={16} color={colors.muted} />}
                  </TouchableOpacity>
                </View>
              </View>

              <Field label="Invite Code (optional)" icon={Users}>
                <TextInput
                  accessibilityLabel="Referral code"
                  style={styles.input}
                  placeholder="Got a code from a friend?"
                  placeholderTextColor={colors.light}
                  value={referralCode}
                  onChangeText={setReferralCode}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </Field>

              <View style={styles.field}>
                <Text style={styles.label}>Date of Birth</Text>
                <View style={styles.dobRow}>
                  <View style={[styles.inputWrap, styles.dobInputWrap, { flex: 1 }]}>
                    <TextInput
                      style={[styles.input, styles.dobInput]}
                      placeholder="DD"
                      placeholderTextColor={colors.light}
                      value={dobDay}
                      onChangeText={t => setDobDay(t.replace(/[^0-9]/g, '').slice(0, 2))}
                      keyboardType="number-pad"
                      maxLength={2}
                      textAlign="center"
                      accessibilityLabel="Day of birth"
                    />
                  </View>
                  <View style={[styles.inputWrap, styles.dobInputWrap, { flex: 1 }]}>
                    <TextInput
                      style={[styles.input, styles.dobInput]}
                      placeholder="MM"
                      placeholderTextColor={colors.light}
                      value={dobMonth}
                      onChangeText={t => setDobMonth(t.replace(/[^0-9]/g, '').slice(0, 2))}
                      keyboardType="number-pad"
                      maxLength={2}
                      textAlign="center"
                      accessibilityLabel="Month of birth"
                    />
                  </View>
                  <View style={[styles.inputWrap, styles.dobInputWrap, { flex: 1.4 }]}>
                    <TextInput
                      style={[styles.input, styles.dobInput]}
                      placeholder="YYYY"
                      placeholderTextColor={colors.light}
                      value={dobYear}
                      onChangeText={t => setDobYear(t.replace(/[^0-9]/g, '').slice(0, 4))}
                      keyboardType="number-pad"
                      maxLength={4}
                      textAlign="center"
                      accessibilityLabel="Year of birth"
                    />
                  </View>
                </View>
                <Text style={styles.dobHint}>
                  You need to be {MIN_SIGNUP_AGE} or older to join UniBlueprint. This is kept private and never shown on your profile.
                </Text>
              </View>

              <TouchableOpacity accessibilityRole="button"
                style={styles.termsRow}
                activeOpacity={0.75}
                onPress={() => setAgreedToTerms(v => !v)}
              >
                <View style={[styles.termsCheckbox, agreedToTerms && styles.termsCheckboxOn]}>
                  {agreedToTerms && <Check size={12} color={colors.accentFg} strokeWidth={3} />}
                </View>
                <Text style={styles.terms}>
                  I agree to the{' '}
                  <Text style={styles.termsLink} onPress={() => Linking.openURL(WEBSITE_LINKS.terms)}>
                    Terms of Service
                  </Text>{' '}
                  and{' '}
                  <Text style={styles.termsLink} onPress={() => Linking.openURL(WEBSITE_LINKS.privacy)}>
                    Privacy Policy
                  </Text>.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity accessibilityRole="button"
                style={styles.primaryBtn}
                activeOpacity={0.85}
                onPress={handleStep1Continue}
              >
                <Text style={styles.primaryBtnText}>Continue</Text>
              </TouchableOpacity>

              <TouchableOpacity accessibilityRole="button"
                style={styles.secondaryBtn}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('SignIn')}
              >
                <Text style={styles.secondaryBtnText}>Already have an account? Sign in</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ── Step 2: Situation ───────────────────────────────────────────── */}
          {step === 2 && (
            <>
              <Text style={styles.stepLabel}>Step 3 of 11</Text>
              <Text style={styles.title}>Who are you?</Text>
              <Text style={styles.sub}>
                This sets the words we use for you, like what Campus Connect is called. You can change it later in Settings.
              </Text>

              {SITUATION_GROUPS.map(g => (
                <View key={g.title}>
                  <Text style={styles.groupLabel}>{g.title}</Text>
                  <View style={styles.situationGroup}>
                    {g.keys.map((k, n) => {
                      const s = SITUATIONS.find(x => x.key === k)
                      if (!s) return null
                      const isSelected = situation === s.key
                      return (
                        <TouchableOpacity
                          key={s.key}
                          style={[
                            styles.situationRow,
                            n > 0 && styles.situationRowDivider,
                            isSelected && styles.situationRowActive,
                          ]}
                          activeOpacity={0.8}
                          onPress={() => { setSituation(s.key); setError('') }}
                          accessibilityRole="radio"
                          accessibilityState={{ checked: isSelected }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={styles.situationLabel}>{s.label}</Text>
                            {isSelected && !!s.sub && <Text style={styles.situationSub}>{s.sub}</Text>}
                          </View>
                          <View style={[styles.situationRadio, isSelected && styles.situationRadioActive]}>
                            {isSelected && <Check size={13} color={colors.accentFg} strokeWidth={3} />}
                          </View>
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </View>
              ))}

              <TouchableOpacity accessibilityRole="button"
                style={[styles.primaryBtn, { marginTop: spacing.xl }]}
                activeOpacity={0.85}
                onPress={handleStep2Continue}
                disabled={loading}
              >
                <Text style={styles.primaryBtnText}>{loading ? 'Creating account…' : 'Continue'}</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ── Step 3: Details + Interests + Availability ──────────────────── */}
          {step === 3 && (
            <>
              <Text style={styles.stepLabel}>Step 4 of 11</Text>

              {/* Generic title for situations without specific details */}
              {situation !== 'in_college' && situation !== 'plc' && situation !== 'apprenticeship' && (
                <>
                  <Text style={styles.title}>A bit about you.</Text>
                  <Text style={styles.sub}>
                    Your interests and availability help others find you in the Directory.
                  </Text>
                </>
              )}

              {/* In College / University */}
              {situation === 'in_college' && (
                <>
                  <Text style={styles.title}>Your institution.</Text>
                  <Text style={styles.sub}>
                    Used to personalise Campus Connect and your community feed.
                  </Text>

                  {/* Institution search */}
                  <View style={styles.field}>
                    <Text style={styles.label}>Institution</Text>
                    <View style={[
                      styles.inputWrap,
                      showInstList && instResults.length > 0 && styles.inputWrapOpen,
                    ]}>
                      <GraduationCap size={16} color={colors.muted} style={{ marginRight: 10 }} />
                      <TextInput
                        accessibilityLabel="Search for your college"
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Search by name or short form…"
                        placeholderTextColor={colors.light}
                        value={institutionQuery}
                        onChangeText={text => {
                          setInstitutionQuery(text)
                          setSelectedInstitution(null)
                          setShowInstList(true)
                        }}
                        onFocus={() => setShowInstList(true)}
                        autoCorrect={false}
                        autoCapitalize="words"
                      />
                      {selectedInstitution && (
                        <View style={styles.shortBadge}>
                          <Text style={styles.shortBadgeText}>{selectedInstitution.short}</Text>
                        </View>
                      )}
                    </View>

                    {/* Results dropdown */}
                    {showInstList && instResults.length > 0 && (
                      <View style={styles.instDropdown}>
                        {instResults.map((inst, i) => (
                          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: selectedInstitution?.id === inst.id }}
                            key={inst.id}
                            style={[
                              styles.instItem,
                              i < instResults.length - 1 && styles.instItemDivider,
                              selectedInstitution?.id === inst.id && styles.instItemSelected,
                            ]}
                            onPress={() => selectInstitution(inst)}
                            activeOpacity={0.75}
                          >
                            <View style={styles.instItemShort}>
                              <Text style={styles.instItemShortText}>{inst.short}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.instItemName} numberOfLines={1}>{inst.name}</Text>
                              {inst.city ? <Text style={styles.instItemCity}>{inst.city}</Text> : null}
                            </View>
                            {selectedInstitution?.id === inst.id && (
                              <Check size={13} color={colors.textPrimary} strokeWidth={2.5} />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {/* Hint when field is empty and no results */}
                    {showInstList && !institutionQuery.trim() && (
                      <View style={styles.instHint}>
                        <Text style={styles.instHintText}>
                          Type to search, e.g. "UCD", "TU Dublin", "MTU"
                        </Text>
                      </View>
                    )}
                  </View>

                  <Field label="Course or Programme (optional)" icon={BookOpen}>
                    <TextInput
                      accessibilityLabel="Course or subject"
                      style={styles.input}
                      placeholder="e.g. Business, Computer Science"
                      placeholderTextColor={colors.light}
                      value={course}
                      onChangeText={setCourse}
                    />
                  </Field>

                  <Field label="Year of Study (optional)" icon={Calendar}>
                    <TextInput
                      accessibilityLabel="Year of study"
                      style={styles.input}
                      placeholder="e.g. 1st Year, 3rd Year, Postgrad"
                      placeholderTextColor={colors.light}
                      value={yearOfStudy}
                      onChangeText={setYearOfStudy}
                      autoCapitalize="words"
                    />
                  </Field>
                </>
              )}

              {/* PLC */}
              {situation === 'plc' && (
                <>
                  <Text style={styles.title}>Where are you studying?</Text>
                  <Text style={styles.sub}>
                    Search for your FE college or PLC provider. Type freely if yours isn't listed.
                  </Text>

                  {/* Institution search, same mechanism as in_college */}
                  <View style={styles.field}>
                    <Text style={styles.label}>College or Provider</Text>
                    <View style={[
                      styles.inputWrap,
                      showInstList && instResults.length > 0 && styles.inputWrapOpen,
                    ]}>
                      <GraduationCap size={16} color={colors.muted} style={{ marginRight: 10 }} />
                      <TextInput
                        accessibilityLabel="Search for your college"
                        style={[styles.input, { flex: 1 }]}
                        placeholder="e.g. Coláiste Dhúlaigh, BCFE, CSN…"
                        placeholderTextColor={colors.light}
                        value={institutionQuery}
                        onChangeText={text => {
                          setInstitutionQuery(text)
                          setSelectedInstitution(null)
                          setShowInstList(true)
                        }}
                        onFocus={() => setShowInstList(true)}
                        autoCorrect={false}
                        autoCapitalize="words"
                      />
                      {selectedInstitution && (
                        <View style={styles.shortBadge}>
                          <Text style={styles.shortBadgeText}>{selectedInstitution.short}</Text>
                        </View>
                      )}
                    </View>

                    {showInstList && instResults.length > 0 && (
                      <View style={styles.instDropdown}>
                        {instResults.map((inst, i) => (
                          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: selectedInstitution?.id === inst.id }}
                            key={inst.id}
                            style={[
                              styles.instItem,
                              i < instResults.length - 1 && styles.instItemDivider,
                              selectedInstitution?.id === inst.id && styles.instItemSelected,
                            ]}
                            onPress={() => selectInstitution(inst)}
                            activeOpacity={0.75}
                          >
                            <View style={styles.instItemShort}>
                              <Text style={styles.instItemShortText} numberOfLines={1}>{inst.short}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.instItemName} numberOfLines={1}>{inst.name}</Text>
                              {inst.city ? <Text style={styles.instItemCity}>{inst.city}</Text> : null}
                            </View>
                            {selectedInstitution?.id === inst.id && (
                              <Check size={13} color={colors.textPrimary} strokeWidth={2.5} />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {showInstList && !institutionQuery.trim() && (
                      <View style={styles.instHint}>
                        <Text style={styles.instHintText}>
                          Type to search, e.g. "BCFE", "CSN", "Rathmines"
                        </Text>
                      </View>
                    )}
                  </View>

                  <Field label="Course (optional)" icon={BookOpen}>
                    <TextInput
                      accessibilityLabel="Course or subject"
                      style={styles.input}
                      placeholder="e.g. Business Studies"
                      placeholderTextColor={colors.light}
                      value={course}
                      onChangeText={setCourse}
                    />
                  </Field>

                  <Field label="Year of Study (optional)" icon={Calendar}>
                    <TextInput
                      accessibilityLabel="Year of study"
                      style={styles.input}
                      placeholder="e.g. 1st Year, 2nd Year"
                      placeholderTextColor={colors.light}
                      value={yearOfStudy}
                      onChangeText={setYearOfStudy}
                      autoCapitalize="words"
                    />
                  </Field>

                  <View style={styles.infoCard}>
                    <Text style={styles.infoText}>
                      Not listed? Type your college above and we will add it to the directory.
                    </Text>
                  </View>
                </>
              )}

              {/* Apprenticeship */}
              {situation === 'apprenticeship' && (
                <>
                  <Text style={styles.title}>Your apprenticeship.</Text>
                  <Text style={styles.sub}>
                    Select your trade from the SOLAS-recognised list. Both fields are optional.
                  </Text>

                  {/* Trade picker */}
                  <View style={styles.field}>
                    <Text style={styles.label}>Trade or Craft</Text>
                    <View style={[
                      styles.inputWrap,
                      showTradeList && tradeResults.length > 0 && styles.inputWrapOpen,
                    ]}>
                      <Briefcase size={16} color={colors.muted} style={{ marginRight: 10 }} />
                      <TextInput
                        accessibilityLabel="Search for your trade"
                        style={[styles.input, { flex: 1 }]}
                        placeholder="e.g. Electrical, Plumbing, Software Developer"
                        placeholderTextColor={colors.light}
                        value={tradeQuery}
                        onChangeText={text => {
                          setTradeQuery(text)
                          setSelectedTrade(null)
                          setShowTradeList(true)
                        }}
                        onFocus={() => setShowTradeList(true)}
                        autoCorrect={false}
                        autoCapitalize="words"
                      />
                      {selectedTrade && (
                        <View style={styles.shortBadge}>
                          <Text style={styles.shortBadgeText}>{selectedTrade.category}</Text>
                        </View>
                      )}
                    </View>

                    {showTradeList && tradeResults.length > 0 && (
                      <View style={styles.instDropdown}>
                        {tradeResults.map((t, i) => (
                          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: selectedTrade?.id === t.id }}
                            key={t.id}
                            style={[
                              styles.instItem,
                              i < tradeResults.length - 1 && styles.instItemDivider,
                              selectedTrade?.id === t.id && styles.instItemSelected,
                            ]}
                            onPress={() => {
                              setSelectedTrade(t)
                              setTradeQuery(t.name)
                              setShowTradeList(false)
                            }}
                            activeOpacity={0.75}
                          >
                            <View style={[styles.instItemShort, styles.tradeCategoryBadge,
                              t.category === 'Craft' ? styles.tradeCraft : styles.tradeConsortium,
                            ]}>
                              <Text style={styles.tradeCategoryText}>{t.category}</Text>
                            </View>
                            <Text style={[styles.instItemName, { flex: 1 }]} numberOfLines={1}>{t.name}</Text>
                            {selectedTrade?.id === t.id && (
                              <Check size={13} color={colors.textPrimary} strokeWidth={2.5} />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {showTradeList && !tradeQuery.trim() && (
                      <View style={styles.instHint}>
                        <Text style={styles.instHintText}>
                          Type to search, e.g. "Electrical", "Plumbing", "Software"
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* ETB provider picker */}
                  <View style={styles.field}>
                    <Text style={styles.label}>Training Provider</Text>
                    <View style={[
                      styles.inputWrap,
                      showProviderList && providerResults.length > 0 && styles.inputWrapOpen,
                    ]}>
                      <MapPin size={16} color={colors.muted} style={{ marginRight: 10 }} />
                      <TextInput
                        accessibilityLabel="Search for your training provider"
                        style={[styles.input, { flex: 1 }]}
                        placeholder="e.g. City of Dublin ETB, Cork ETB"
                        placeholderTextColor={colors.light}
                        value={providerQuery}
                        onChangeText={text => {
                          setProviderQuery(text)
                          setSelectedProvider(null)
                          setShowProviderList(true)
                        }}
                        onFocus={() => setShowProviderList(true)}
                        autoCorrect={false}
                        autoCapitalize="words"
                      />
                      {selectedProvider && (
                        <View style={styles.shortBadge}>
                          <Text style={styles.shortBadgeText}>{selectedProvider.short}</Text>
                        </View>
                      )}
                    </View>

                    {showProviderList && providerResults.length > 0 && (
                      <View style={styles.instDropdown}>
                        {providerResults.map((p, i) => (
                          <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: selectedProvider?.id === p.id }}
                            key={p.id}
                            style={[
                              styles.instItem,
                              i < providerResults.length - 1 && styles.instItemDivider,
                              selectedProvider?.id === p.id && styles.instItemSelected,
                            ]}
                            onPress={() => {
                              setSelectedProvider(p)
                              setProviderQuery(p.name)
                              setShowProviderList(false)
                            }}
                            activeOpacity={0.75}
                          >
                            <View style={styles.instItemShort}>
                              <Text style={styles.instItemShortText} numberOfLines={1}>{p.short}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.instItemName} numberOfLines={1}>{p.name}</Text>
                              {p.city ? <Text style={styles.instItemCity}>{p.city}</Text> : null}
                            </View>
                            {selectedProvider?.id === p.id && (
                              <Check size={13} color={colors.textPrimary} strokeWidth={2.5} />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}

                    {showProviderList && !providerQuery.trim() && (
                      <View style={styles.instHint}>
                        <Text style={styles.instHintText}>
                          Type to search, e.g. "Dublin ETB", "Cork ETB", "Kildare"
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.infoCard}>
                    <Text style={styles.infoText}>
                      Trade list sourced from SOLAS. A registration number verification step is planned for a future release.
                    </Text>
                  </View>
                </>
              )}

              {/* ── Shared: Account type ────────────────────────────────────── */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionLabel}>Your account type</Text>
              <Text style={styles.sectionSub}>
                We use this to tailor tools like Budgeting to you. Defaulted from what you picked above, change it if it's not quite right.
              </Text>
              <View style={{ gap: 8 }}>
                {USER_TYPES.map(t => {
                  const isSelected = userType === t.key
                  return (
                    <TouchableOpacity
                      key={t.key}
                      style={[styles.statusOption, isSelected && styles.statusOptionActive]}
                      onPress={() => { setUserType(t.key); setUserTypeTouched(true) }}
                      activeOpacity={0.8}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.statusOptionLabel, isSelected && styles.statusOptionLabelActive]}>
                          {t.label}
                        </Text>
                        <Text style={styles.statusOptionSub}>{t.sub}</Text>
                      </View>
                      <View style={[styles.statusCheck, isSelected && styles.statusCheckActive]}>
                        {isSelected && <Check size={12} color={colors.accentFg} strokeWidth={3} />}
                      </View>
                    </TouchableOpacity>
                  )
                })}
              </View>

              {/* ── Shared: Directory visibility ────────────────────────────── */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionLabel}>Directory visibility</Text>
              <Text style={styles.sectionSub}>
                Choose who can find you in the Directory. You can change this later from Profile.
              </Text>
              <View style={{ gap: 8 }}>
                {VISIBILITY_OPTIONS.map(opt => {
                  const isSelected = discoverable === (opt.key === 'public')
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[styles.statusOption, isSelected && styles.statusOptionActive]}
                      onPress={() => setDiscoverable(opt.key === 'public')}
                      activeOpacity={0.8}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.statusOptionLabel, isSelected && styles.statusOptionLabelActive]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.statusOptionSub}>{opt.sub}</Text>
                      </View>
                      <View style={[styles.statusCheck, isSelected && styles.statusCheckActive]}>
                        {isSelected && <Check size={12} color={colors.accentFg} strokeWidth={3} />}
                      </View>
                    </TouchableOpacity>
                  )
                })}
              </View>

              {/* ── Shared: Interests chip grid + your own ──────────────────── */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionLabel}>Your interests</Text>
              <Text style={styles.sectionSub}>
                Select up to {MAX_INTERESTS}, or add your own, these are how Course Connect and the
                Directory find people who match you, whatever course, trade, or job they're on.
              </Text>
              <View style={styles.chipGrid}>
                {INTERESTS.map(interest => {
                  const isSelected = selectedInterests.has(interest.id)
                  const atMax = (selectedInterests.size + customInterests.length) >= MAX_INTERESTS && !isSelected
                  return (
                    <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!isSelected }}
                      key={interest.id}
                      style={[styles.chip, isSelected && styles.chipActive, atMax && styles.chipDisabled]}
                      onPress={() => toggleInterest(interest.id)}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {interest.label}
                      </Text>
                    </TouchableOpacity>
                  )
                })}
              </View>

              {/* Add your own — same custom-label mechanism as the Interests
                  settings screen (components/profile/InterestsModal.jsx),
                  just surfaced at sign-up time too. */}
              <View style={styles.customInterestRow}>
                <TextInput
                  accessibilityLabel="Add your own interest"
                  style={styles.customInterestInput}
                  placeholder="Add your own interest…"
                  placeholderTextColor={colors.light}
                  value={customInterestText}
                  onChangeText={setCustomInterestText}
                  onSubmitEditing={addCustomInterest}
                  returnKeyType="done"
                  maxLength={30}
                  editable={(selectedInterests.size + customInterests.length) < MAX_INTERESTS}
                />
                <TouchableOpacity
                  style={[styles.customInterestAddBtn, !customInterestText.trim() && { opacity: 0.5 }]}
                  activeOpacity={0.8}
                  onPress={addCustomInterest}
                  disabled={!customInterestText.trim()}
                  accessibilityRole="button"
                  accessibilityLabel="Add custom interest"
                >
                  <Text style={styles.customInterestAddBtnText}>Add</Text>
                </TouchableOpacity>
              </View>
              {customInterests.length > 0 && (
                <View style={styles.chipGrid}>
                  {customInterests.map(label => (
                    <TouchableOpacity accessibilityRole="button"
                      key={label}
                      style={[styles.chip, styles.chipActive]}
                      onPress={() => removeCustomInterest(label)}
                      activeOpacity={0.75}
                    >
                      <Text style={styles.chipTextActive}>{label} ✕</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {(selectedInterests.size + customInterests.length) > 0 && (
                <Text style={styles.chipCount}>{selectedInterests.size + customInterests.length} of {MAX_INTERESTS} selected</Text>
              )}

              {/* ── Shared: Availability ────────────────────────────────────── */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionLabel}>What are you open to?</Text>
              <Text style={styles.sectionSub}>Select all that apply.</Text>
              <View style={{ gap: 8 }}>
                {STATUS_OPTIONS.map(opt => {
                  const isSelected = selectedStatuses.has(opt.key)
                  return (
                    <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!isSelected }}
                      key={opt.key}
                      style={[styles.statusOption, isSelected && styles.statusOptionActive]}
                      onPress={() => toggleStatus(opt.key)}
                      activeOpacity={0.8}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.statusOptionLabel, isSelected && styles.statusOptionLabelActive]}>
                          {opt.label}
                        </Text>
                        <Text style={styles.statusOptionSub}>{opt.sub}</Text>
                      </View>
                      <View style={[styles.statusCheck, isSelected && styles.statusCheckActive]}>
                        {isSelected && <Check size={12} color={colors.accentFg} strokeWidth={3} />}
                      </View>
                    </TouchableOpacity>
                  )
                })}
              </View>

              <TouchableOpacity accessibilityRole="button"
                style={[styles.primaryBtn, { marginTop: spacing.xl }, loading && { opacity: 0.7 }]}
                activeOpacity={0.85}
                onPress={doSignUp}
                disabled={loading}
              >
                <Text style={styles.primaryBtnText}>{loading ? 'Creating account…' : 'Create Account'}</Text>
              </TouchableOpacity>

              <TouchableOpacity accessibilityRole="button" style={styles.skipBtn} activeOpacity={0.7} onPress={doSignUp} disabled={loading}>
                <Text style={styles.skipBtnText}>Skip for now</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

