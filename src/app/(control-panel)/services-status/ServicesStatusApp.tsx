'use client';

import FusePageSimple from '@fuse/core/FusePageSimple';
import { useState } from 'react';
import { styled } from '@mui/material/styles';
import { 
    Typography, 
    Card, 
    CardContent, 
    Grid, 
    Button, 
    TextField, 
    CircularProgress, 
    Alert, 
    Box,
    Paper,
    Divider,
    Chip
} from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import SmsIcon from '@mui/icons-material/Sms';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import SendIcon from '@mui/icons-material/Send';
import { useGetServicesStatusQuery, useSendTestEmailMutation } from './ServicesStatusApi';

const Root = styled(FusePageSimple)(({ theme }) => ({
'& .FusePageSimple-header': {
backgroundColor: theme.palette.background.paper,
borderBottomWidth: 1,
borderBottomStyle: 'solid',
borderColor: theme.palette.divider,
},
'& .FusePageSimple-content': {
        padding: theme.spacing(3),
    }
}));

function ServicesStatusApp() {
const { data, isLoading, error, refetch } = useGetServicesStatusQuery();
const [sendTestEmail, { isLoading: isSending, isSuccess, isError: sendError, error: sendErrorInfo }] = useSendTestEmailMutation();
const [testEmail, setTestEmail] = useState('');

const handleSendTest = async () => {
if (!testEmail) return;
try {
await sendTestEmail({ email: testEmail }).unwrap();
} catch (err) {
console.error('Failed to send test email:', err);
}
};

if (isLoading) return <FuseLoading />;

const services = data?.services || {};

return (
<Root
header={
<div className="flex flex-col sm:flex-row flex-1 items-center justify-between p-24">
<div className="flex flex-col">
<Typography className="text-24 md:text-32 font-extrabold tracking-tight">
Services Status
</Typography>
<Typography color="text.secondary">
Monitor and test backend communication services
</Typography>
</div>
                    <Button 
                        variant="contained" 
                        color="primary" 
                        onClick={() => refetch()}
                        startIcon={<CheckCircleOutlineIcon />}
                    >
                        Refresh Status
                    </Button>
</div>
}
content={
<div className="max-w-7xl">
<Grid container spacing={4}>
{/* Email Service Status */}
<Grid item xs={12} md={6}>
<Card elevation={3}>
<CardContent className="p-24">
<Box className="flex items-center justify-between mb-16">
<Box className="flex items-center">
<MailOutlineIcon color="primary" sx={{ fontSize: 40, mr: 2 }} />
<Typography variant="h5" className="font-bold">Email Service</Typography>
</Box>
<Chip 
icon={services.email?.configured ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
label={services.email?.configured ? "Configured" : "Not Configured"} 
color={services.email?.configured ? "success" : "error"}
variant="outlined"
/>
</Box>
<Typography color="text.secondary" className="mb-8">
{services.email?.message || (services.email?.configured ? "Brevo API connection successful" : "Service not configured or failed to connect")}
</Typography>
{services.email?.error && (
<Alert severity="error" className="mt-8">
{services.email.error}
</Alert>
)}
</CardContent>
</Card>
</Grid>

{/* SMS Service Status */}
<Grid item xs={12} md={6}>
<Card elevation={3}>
<CardContent className="p-24">
<Box className="flex items-center justify-between mb-16">
<Box className="flex items-center">
<SmsIcon color="secondary" sx={{ fontSize: 40, mr: 2 }} />
<Typography variant="h5" className="font-bold">SMS Service</Typography>
</Box>
<Chip 
icon={services.sms?.configured ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
label={services.sms?.configured ? "Configured" : "Not Configured"} 
color={services.sms?.configured ? "success" : "error"}
variant="outlined"
/>
</Box>
<Typography color="text.secondary" className="mb-8">
{services.sms?.message || (services.sms?.configured ? "SMS service is operational" : "Service not configured")}
</Typography>
{services.sms?.error && (
<Alert severity="error" className="mt-8">
{services.sms.error}
</Alert>
)}
</CardContent>
</Card>
</Grid>

{/* Email Test Panel */}
<Grid item xs={12}>
<Paper className="p-32 mt-16" elevation={1}>
<Typography variant="h6" className="font-bold mb-16">Test Email Integration</Typography>
<Divider className="mb-24" />

{isSuccess && (
<Alert severity="success" className="mb-16">
Test email sent successfully! Please check your inbox.
</Alert>
)}

{sendError && (
<Alert severity="error" className="mb-16">
{typeof sendErrorInfo === 'object' && 'data' in sendErrorInfo ? (sendErrorInfo.data as any).message : 'Failed to send test email'}
</Alert>
)}

<Box className="flex flex-col sm:flex-row items-start gap-16">
<TextField
label="Recipient Email Address"
placeholder="e.g., example@mail.com"
variant="outlined"
fullWidth
value={testEmail}
onChange={(e) => setTestEmail(e.target.value)}
disabled={!services.email?.configured || isSending}
/>
<Button
variant="contained"
color="primary"
size="large"
className="min-h-56 px-32"
onClick={handleSendTest}
disabled={!testEmail || !services.email?.configured || isSending}
startIcon={isSending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
>
{isSending ? 'Sending...' : 'Send Test'}
</Button>
</Box>
{!services.email?.configured && (
<Typography variant="caption" color="error" className="mt-8 block">
Email service must be configured to send test emails.
</Typography>
)}
</Paper>
</Grid>
</Grid>
</div>
}
/>
);
}

function FuseLoading() {
return (
<div className="flex items-center justify-center p-64">
<CircularProgress />
</div>
);
}

export default ServicesStatusApp;
