import React, { useEffect, useRef, useState } from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import PhoneCallbackIcon from '@mui/icons-material/PhoneCallback';
import '../../css/components/rnPartnerActivity.css';

interface LeadCallDetailsProps {
    activity: {
        statusName?: string;
        subStatusName?: string;
        recording_link?: string;
        byName?: string;
        addedDateTime?: string;
        activity?: string; // e.g. "Voicebot" for bot calls
        description?: string;
    };
    index: number;
}

const LeadCallDetails: React.FC<LeadCallDetailsProps> = ({ activity, index }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            const handleLoadedMetadata = () => {
                // Duration calculation is available if needed in the future
                const seconds = Math.floor(audio.duration);
                const minutes = Math.floor(seconds / 60);
                const remainingSeconds = seconds % 60;
                const durationString = `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
                console.log('Audio duration:', durationString);
            };

            audio.addEventListener('loadedmetadata', handleLoadedMetadata);
            return () => {
                audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            };
        }
    }, [activity?.recording_link]);

    const description = activity?.description || "";
    const isLongText = description.length > 55;

    return (
        <div key={`call-${index}`} className="activity-entry">
            <div className="activity-avatar"><PhoneCallbackIcon fontSize='large' /></div>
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

                    {activity?.activity === "Voicebot" && description && (
                        <div className="activity-voicebot-description">
                            <span>
                                Recording Summary:&nbsp;
                                {expanded || !isLongText
                                    ? description
                                    : `${description.slice(0, 55)}...`}
                            </span>

                            {isLongText && (
                                <button
                                    className="view-more-text"
                                    onClick={() => setExpanded(!expanded)}
                                >
                                    {expanded ? "View Less" : "View More"}
                                </button>
                            )}
                        </div>
                    )}
                    <div className="activity-divider-line"></div>
                    <div className="activity-footer">
                        <span>{activity?.activity === "Voicebot" ? "By Bot" : `By Advisor (${activity?.byName})`}</span>
                        <span>{activity?.addedDateTime}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeadCallDetails;
