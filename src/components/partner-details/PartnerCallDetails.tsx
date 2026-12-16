import React, { useEffect, useRef } from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import PhoneCallbackIcon from '@mui/icons-material/PhoneCallback';

interface PartnerCallDetailsProps {
    activity: {
        statusName?: string;
        subStatusName?: string;
        byName?: string;
        addedDateTime?: string;
        recording_link?: string;
        commentAditional?: string;
    };
    index: number;
}

const PartnerCallDetails: React.FC<PartnerCallDetailsProps> = ({ activity, index }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    // const [duration, setDuration] = useState<string>("0:00");

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            const handleLoadedMetadata = (): void => {
                // Duration handling can be added here if needed
                console.log('Audio metadata loaded');
            };

            audio.addEventListener('loadedmetadata', handleLoadedMetadata);
            return () => {
                audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            };
        }
    }, [activity?.recording_link]);

    return (
        <div key={`call-${index}`} className="activity-entry">
            <div className="activity-avatar"><PhoneCallbackIcon fontSize="large" /></div>
            <div className="activity-timeline-line" />
            <div className="activity-content">
                <div className="activity-details-box">
                    <div className="activity-title">Call Details</div>
                    <div className="activity-details-row">
                        <div>Disposition: {activity?.statusName}</div>
                        <div>Sub Disposition: {activity?.subStatusName}</div>
                    </div>

                    <div className="activity-divider-line"></div>

                    {activity?.recording_link && (
                        <div className="activity-recording-box">
                            <div className="activity-recording-header">
                                <div className="activity-recording-left">
                                    <span>Call Recording</span>
                                </div>
                                <a href={activity.recording_link} download target="_blank" rel="noopener noreferrer">
                                    <DownloadIcon className="activity-download-icon" />
                                </a>
                            </div>

                            <audio
                                ref={audioRef}
                                src={activity.recording_link}
                                controls
                                className="activity-audio-element"
                                preload="metadata"
                            />
                        </div>
                    )}

                    <div className="activity-divider-line"></div>
                    <div className="activity-footer">
                        <span>By Advisor ({activity?.byName})</span>
                        <span>{activity?.addedDateTime}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PartnerCallDetails;
